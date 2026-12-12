import { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { PROJECT_CHANNELS } from './tvChannels';
import { tvAudio } from './tvAudio';
import { radioPlayer } from './radioPlayer';
import CassetteStage from './CassetteStage';
import { preloadCaseModal } from '../modals/caseRegistry';
import styles from './RetroTVExperience.module.css';

const REEL_WORKS = PROJECT_CHANNELS.map((c) => c.work);
const TOTAL_PROJECTS = REEL_WORKS.length;

const ACT1_VH = 1.15;
const INTERLUDE_VH = 0.85; // "WHAT DO YOU WANT TO SEE?" zoom-up transition into Act 2
const ACT2_BREATH_VH = 0.85; // Breathing space after the last project before returning to Act 3 credits
const ACT2_VH = TOTAL_PROJECTS * 0.56 + ACT2_BREATH_VH;
const ACT3_VH = 1.15;
const TOTAL_VH = ACT1_VH + INTERLUDE_VH + ACT2_VH + ACT3_VH;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// PERF: only touch the DOM when a style value actually changed (avoids per-frame style recalcs),
// and quantize continuous values so backdrop-filter blur is not re-rasterized every single frame.
function setStyle(el, key, value) {
  if (el.style[key] !== value) el.style[key] = value;
}
function quant(v, step) {
  return Math.round(v / step) * step;
}

export default function RetroTVExperience({
  onSelectProject,
  onOpenAbout,
  onExitTV,
  activeCase,
  isClosingModal = false,
  introReady = true,
}) {
  const scrollerRef = useRef(null);
  const scrollVhRef = useRef(0);
  const digitalBgRef = useRef(null);
  const introVeilRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const peripheralDofRef = useRef(null);
  const titleOverlayRef = useRef(null);
  const titleHeadingRef = useRef(null);
  const prevSmoothFloatRef = useRef(0);
  const titleAnimRef = useRef({
    vel: 0,
    rotY: 42,
    rotX: 0,
    skewY: -1.5,
    stretch: 1,
    squash: 1,
    driftY: 0,
  });
  const warpPortalRef = useRef(null);
  const interludeRef = useRef(null);
  const outroActionsRef = useRef(null);
  const prevWarpZoneRef = useRef(false);

  const prevActiveCaseRef = useRef(activeCase);
  const zoomWorkIdRef = useRef(null);
  const isTitleAnimatingRef = useRef(false);
  const glitchTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  const [act, setAct] = useState(1); // 1 = Room, 1.5 = Interlude, 2 = Cassettes, 3 = Dolly-Out TV Contact
  const [activeIdx, setActiveIdx] = useState(0);
  const [isGlitching, setIsGlitching] = useState(false);
  const [zoomWorkId, setZoomWorkId] = useState(null);
  const [returnTrigger, setReturnTrigger] = useState(0);
  const [muted, setMuted] = useState(false);
  const [copiedType, setCopiedType] = useState(null);
  const [radioState, setRadioState] = useState(() => radioPlayer.getState());
  const [perfTier, setPerfTier] = useState(2);

  useEffect(() => {
    const unsub = radioPlayer.subscribe(setRadioState);
    return () => {
      unsub();
      radioPlayer.stop();
    };
  }, []);

  useEffect(() => {
    tvAudio.setMuted(muted);
    radioPlayer.setMuted(muted);
  }, [muted]);

  // Keep the dim dark 3D room clearly visible behind the POV cigarette before turning on the TV,
  // then run a quick crisp rack-focus pulse as the TV & room lights power on!
  useEffect(() => {
    const el = introVeilRef.current;
    if (!el) return;
    gsap.killTweensOf(el);
    if (!introReady) {
      gsap.set(el, { filter: 'none', scale: 1 });
      return;
    }
    gsap.fromTo(
      el,
      { filter: 'blur(8px) brightness(1.35)', scale: 1.03 },
      {
        filter: 'blur(0px) brightness(1)',
        scale: 1,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'filter,transform',
      }
    );
  }, [introReady]);

  useEffect(() => {
    return () => {
      if (glitchTimerRef.current) clearTimeout(glitchTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Continuous native scroll handler — updates DOM overlays directly via refs (zero scroll re-renders)
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    let rafId = null;
    let lastAct = 1;

    const update = () => {
      rafId = null;
      const vh = window.innerHeight || 900;
      const sv = el.scrollTop / vh;
      scrollVhRef.current = sv;

      const interludeEnd = ACT1_VH + INTERLUDE_VH;
      const act2End = interludeEnd + ACT2_VH;

      let nextAct = 1;
      if (sv >= act2End) nextAct = 3;
      else if (sv >= interludeEnd) nextAct = 2;
      else if (sv >= ACT1_VH) nextAct = 1.5;

      if (nextAct !== lastAct) {
        lastAct = nextAct;
        setAct(nextAct);
      }

      // 1. Act 1 Peripheral Depth-of-Field Blur is handled natively in linear HDR inside the WebGL fisheye shader
      // (avoids Chromium/Safari backdrop-filter color & brightness shifts over the WebGL canvas!)
      if (peripheralDofRef.current) {
        setStyle(peripheralDofRef.current, 'opacity', '0');
        setStyle(peripheralDofRef.current, 'backdropFilter', 'none');
        setStyle(peripheralDofRef.current, 'webkitBackdropFilter', 'none');
      }

      // 1b. CRT Warp & Glitch Portal right as you pierce the TV glass (both diving IN at ACT1_VH and emerging OUT at act2End)
      const distToPortalIn = Math.abs(sv - ACT1_VH);
      const distToPortalOut = Math.abs(sv - act2End);
      const warpIntensity = Math.max(
        clamp(1 - distToPortalIn / 0.24, 0, 1),
        clamp(1 - distToPortalOut / 0.24, 0, 1)
      );
      prevWarpZoneRef.current = warpIntensity > 0.45;

      if (canvasWrapRef.current) {
        if (warpIntensity > 0.02) {
          const wScale = 1 + warpIntensity * 0.12;
          const wSkew = Math.sin(sv * 90) * warpIntensity * 2.5;
          setStyle(canvasWrapRef.current, 'transform', `scale(${wScale.toFixed(3)}) skewX(${wSkew.toFixed(2)}deg)`);
        } else {
          setStyle(canvasWrapRef.current, 'transform', 'none');
        }
        setStyle(canvasWrapRef.current, 'filter', 'none');
      }

      if (warpPortalRef.current) {
        const showWarp = warpIntensity > 0.01;
        setStyle(warpPortalRef.current, 'visibility', showWarp ? 'visible' : 'hidden');
        setStyle(warpPortalRef.current, 'opacity', showWarp ? warpIntensity.toFixed(3) : '0');
      }

      // 2. Digital CRT backdrop fades in at Interlude and stays through Act 2 + breath space
      if (digitalBgRef.current) {
        const fadeIn = clamp((sv - ACT1_VH * 0.78) / (ACT1_VH * 0.22), 0, 1);
        const fadeOut = clamp(1 - (sv - (act2End - 0.32)) / 0.32, 0, 1);
        setStyle(digitalBgRef.current, 'opacity', Math.min(fadeIn, fadeOut).toFixed(3));
      }

      // 3. Act 1.5 Interlude ("WHAT DO YOU WANT TO SEE?") dynamically zooms up from the depths into Act 2!
      if (interludeRef.current) {
        const p = (sv - ACT1_VH) / INTERLUDE_VH; // 0..1 inside interlude
        let op = 0;
        if (p >= -0.04 && p <= 0.92) {
          const inFade = clamp((p + 0.04) / 0.24, 0, 1);
          const outFade = clamp((0.86 - p) / 0.3, 0, 1);
          op = Math.min(inFade, outFade);
        }
        const cp = clamp(p, 0, 1.1);
        const scale = 0.48 + cp * 0.92; // zooms up boldly from 0.48 -> 1.40 as you scroll into Act 2
        const liftY = clamp(p - 0.15, 0, 1) * -14;
        const blurPx = p < 0.2 ? (1 - clamp(p / 0.2, 0, 1)) * 8 : p > 0.62 ? clamp((p - 0.62) / 0.28, 0, 1) * 10 : 0;
        const qBlur = quant(blurPx, 0.5);

        setStyle(interludeRef.current, 'visibility', op > 0.01 ? 'visible' : 'hidden');
        setStyle(interludeRef.current, 'opacity', op.toFixed(3));
        setStyle(interludeRef.current, 'transform', `translate3d(0, ${liftY.toFixed(1)}vh, 0) scale(${scale.toFixed(3)})`);
        setStyle(interludeRef.current, 'filter', qBlur > 0.1 ? `blur(${qBlur}px)` : 'none');
      }

      // 4. Act 3 Minimal Bottom Action Strip (appears once TV has dollied back out)
      if (outroActionsRef.current) {
        const p3 = clamp((sv - act2End) / ACT3_VH, 0, 1);
        const op3 = clamp((p3 - 0.45) / 0.4, 0, 1);
        outroActionsRef.current.style.opacity = op3.toFixed(3);
        outroActionsRef.current.style.pointerEvents = op3 > 0.3 ? 'auto' : 'none';
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(update);
      }
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      el.removeEventListener('scroll', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  // Quietly prefetch BlogModal + the currently focused project modal chunk on idle
  // so opening any project has zero chunk-download or Suspense stutter.
  useEffect(() => {
    if (act !== 2 && act !== 1.5) return;
    const work = REEL_WORKS[activeIdx];
    if (!work) return;
    const run = () => preloadCaseModal(work.id);
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(run, { timeout: 600 });
      return () => cancelIdleCallback(id);
    }
    const t = setTimeout(run, 150);
    return () => clearTimeout(t);
  }, [act, activeIdx]);

  // Trigger CRT glitch burst the instant the user clicks "Back to TV" / presses Esc
  useEffect(() => {
    if (!isClosingModal) return;
    setIsGlitching(true);
    if (glitchTimerRef.current) clearTimeout(glitchTimerRef.current);
    glitchTimerRef.current = setTimeout(() => setIsGlitching(false), 260);
  }, [isClosingModal]);

  // Fly CD smoothly back into its stack slot + glide title & DOF blur back into focus together
  useEffect(() => {
    const wasOpen = Boolean(prevActiveCaseRef.current);
    prevActiveCaseRef.current = activeCase;

    if (wasOpen && !activeCase) {
      zoomWorkIdRef.current = null;
      setZoomWorkId(null);
      setReturnTrigger((n) => n + 1);

      if (titleOverlayRef.current) {
        const titleEl = titleOverlayRef.current;
        isTitleAnimatingRef.current = true;
        gsap.killTweensOf(titleEl);
        gsap.fromTo(
          titleEl,
          { opacity: 0, x: -28 },
          {
            opacity: 1,
            x: 0,
            duration: 0.42,
            delay: 0.04,
            ease: 'power3.out',
            clearProps: 'x',
            onComplete: () => {
              isTitleAnimatingRef.current = false;
            },
          }
        );
      }
    }
  }, [activeCase]);

  const handleReelFrame = useCallback(({ act: stageAct, smoothFloat, nearestIdx, isZooming }) => {
    const titleEl = titleOverlayRef.current;
    const headingEl = titleHeadingRef.current;
    const st = titleAnimRef.current;

    if (stageAct !== 2) {
      isTitleAnimatingRef.current = false;
      prevSmoothFloatRef.current = smoothFloat;
      st.vel = 0;
      if (titleEl) {
        gsap.killTweensOf(titleEl);
        setStyle(titleEl, 'opacity', '0');
      }
      return;
    }

    const rawVel = clamp(smoothFloat - prevSmoothFloatRef.current, -0.35, 0.35);
    prevSmoothFloatRef.current = smoothFloat;
    // Smooth velocity with elastic inertia so wheel ticks never cause jitter
    st.vel += (rawVel - st.vel) * 0.18;

    if (isZooming || !titleEl || isTitleAnimatingRef.current) {
      return;
    }

    const delta = nearestIdx - smoothFloat; // -0.5 .. +0.5
    const dist = Math.abs(delta);
    const outOfFocus = clamp((dist - 0.04) / 0.44, 0, 1);

    const enterAlpha = clamp((smoothFloat + 0.58) / 0.48, 0, 1);
    const exitAlpha = clamp((TOTAL_PROJECTS - 0.35 - smoothFloat) / 0.45, 0, 1);
    const tapeEnvelope = Math.min(enterAlpha, exitAlpha);

    // Smooth continuous opacity + vertical glide (sub-pixel smooth, no stepping)
    const titleOp = tapeEnvelope * (1 - outOfFocus * 0.65);
    const targetDriftY = clamp(delta * 36, -48, 48);
    st.driftY += (targetDriftY - st.driftY) * 0.22;

    setStyle(titleEl, 'opacity', titleOp.toFixed(3));
    setStyle(titleEl, 'transform', `translate3d(0, calc(-50% + ${st.driftY.toFixed(2)}px), 0)`);

    // Silky-smooth inertial 3D perspective bend driven by smoothed velocity + smooth wave (no midpoint snap!)
    if (headingEl) {
      const isDesktop = window.innerWidth > 900;
      const baseRotY = isDesktop ? 42 : 0;
      const absVel = Math.abs(st.vel);

      const targetRotY = baseRotY + (isDesktop ? dist * 20 + st.vel * 110 : st.vel * 65);
      const targetRotX = clamp(-st.vel * 185 + Math.sin(delta * Math.PI) * 18, -36, 36);
      const targetSkewY = (isDesktop ? -1.5 : 0) + clamp(-st.vel * 78 + Math.sin(delta * Math.PI) * 8, -16, 16);
      const targetStretch = 1 + Math.min(absVel * 2.2 + dist * 0.14, 0.24);
      const targetSquash = 1 - Math.min(absVel * 0.85, 0.12);

      st.rotY += (targetRotY - st.rotY) * 0.2;
      st.rotX += (targetRotX - st.rotX) * 0.2;
      st.skewY += (targetSkewY - st.skewY) * 0.2;
      st.stretch += (targetStretch - st.stretch) * 0.2;
      st.squash += (targetSquash - st.squash) * 0.2;

      setStyle(
        headingEl,
        'transform',
        `rotateY(${st.rotY.toFixed(2)}deg) rotateX(${st.rotX.toFixed(2)}deg) skewY(${st.skewY.toFixed(2)}deg) scale3d(${st.stretch.toFixed(3)}, ${st.squash.toFixed(3)}, 1)`
      );
    }
  }, []);

  const handleSelectWork = useCallback((workId) => {
    if (!workId || zoomWorkIdRef.current) return;
    preloadCaseModal(workId);
    zoomWorkIdRef.current = workId;
    setZoomWorkId(workId);

    // Smoothly glide & fade out the project title alongside the CD flying toward the camera (no blur!)
    if (titleOverlayRef.current) {
      const titleEl = titleOverlayRef.current;
      isTitleAnimatingRef.current = true;
      gsap.killTweensOf(titleEl);
      gsap.to(titleEl, {
        opacity: 0,
        x: -32,
        duration: 0.32,
        ease: 'power2.out',
      });
    }

    // Start the CRT glitch bridge right as the CD reaches the camera lens (310ms)
    if (glitchTimerRef.current) clearTimeout(glitchTimerRef.current);
    glitchTimerRef.current = setTimeout(() => {
      setIsGlitching(true);
    }, 310);
  }, []);

  const handleZoomComplete = useCallback(() => {
    const id = zoomWorkIdRef.current;
    if (id) {
      // Open modal UNDER the active glitch, then clear glitch once modal has painted
      onSelectProject(id);
    }
    if (glitchTimerRef.current) clearTimeout(glitchTimerRef.current);
    glitchTimerRef.current = setTimeout(() => {
      setIsGlitching(false);
    }, 140);
  }, [onSelectProject]);

  const handleCopy = (text, type) => {
    tvAudio.playButton();
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedType(type);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedType(null), 1800);
    }).catch(() => {});
  };

  const scrollToVh = (vhOffset) => {
    tvAudio.playButton();
    if (scrollerRef.current) {
      scrollerRef.current.scrollTo({
        top: vhOffset * window.innerHeight,
        behavior: 'smooth',
      });
    }
  };

  const activeWork = REEL_WORKS[activeIdx] || REEL_WORKS[0];

  return (
    <div className={`${styles['show-root']} ${isGlitching ? styles['show-glitching'] : ''} ${perfTier === 0 ? styles['perf-low'] : ''}`}>
      {/* Minimal Floating Top Navigation (hidden until user turns on the TV) */}
      {introReady && (
        <header className={styles['show-topbar']}>
          <button
            type="button"
            className={styles['show-brand']}
            onClick={() => scrollToVh(0)}
          >
            Huy <em>Nguyen</em>
          </button>

          <nav className={styles['show-nav']}>
            <button
              type="button"
              className={styles['nav-link-accent']}
              onClick={() => {
                tvAudio.playButton();
                onExitTV();
              }}
            >
              Minimal
            </button>
          </nav>
        </header>
      )}

      {/* Right-Edge Vertical Index Rail (hidden until user turns on the TV) */}
      {introReady && (
        <aside className={styles['index-rail']} aria-label="Reel progress">
          <span className={styles['rail-current']}>
            {act === 1 ? 'ROOM' : act === 1.5 ? 'PLAY' : act === 3 ? 'FIN' : String(activeIdx + 1).padStart(2, '0')}
          </span>
          <span className={styles['rail-line']} />
          <span className={styles['rail-total']}>
            {String(TOTAL_PROJECTS).padStart(2, '0')}
          </span>
        </aside>
      )}

      {/* ── FIXED FULL-VIEWPORT STAGE DRIVEN BY CONTINUOUS SCROLL ── */}
      <div
        className={styles['fixed-stage']}
        onWheel={(e) => {
          if (!activeCase && scrollerRef.current) {
            scrollerRef.current.scrollTop += e.deltaY;
          }
        }}
      >
        {/* Digital CRT Perspective Grid (Interlude + Act 2) */}
        <div
          ref={digitalBgRef}
          className={styles['digital-crt-bg']}
          style={{ opacity: 0 }}
          aria-hidden="true"
        >
          <div className={styles['digital-grid']} />
          <div className={styles['digital-horizon']} />
        </div>

        {/* UNIFIED FULL-VIEWPORT (100vw x 100vh) THREE.JS CANVAS + POST-100% BLUR-IN WRAPPER */}
        <div ref={introVeilRef} className={styles['intro-focus-wrap']}>
          <div ref={canvasWrapRef} className={styles['canvas-wrap']}>
            <CassetteStage
              works={REEL_WORKS}
              scrollVhRef={scrollVhRef}
              act1Vh={ACT1_VH}
              interludeVh={INTERLUDE_VH}
              act2Vh={ACT2_VH}
              act2BreathVh={ACT2_BREATH_VH}
              act3Vh={ACT3_VH}
              isPaused={Boolean(activeCase)}
              introReady={introReady}
              radioState={{
                isPlaying: radioState.isPlaying,
                dialPos: radioState.track?.dialPos ?? 0.14,
              }}
              onToggleRadio={() => radioPlayer.toggle()}
              zoomWorkId={zoomWorkId}
              returnTrigger={returnTrigger}
              onActiveIndexChange={setActiveIdx}
              onReelFrame={handleReelFrame}
              onQualityChange={setPerfTier}
              onSelectWork={handleSelectWork}
              onZoomComplete={handleZoomComplete}
            />
          </div>
        </div>

        {/* ACT 1 PERIPHERAL DEPTH-OF-FIELD BLUR LENS (BLURS ROOM OBJECTS AROUND TV WHILE ZOOMING IN) */}
        <div ref={peripheralDofRef} className={styles['peripheral-dof']} aria-hidden="true" />

        {/* CRT WARP & GLITCH PORTAL (PEAKS AS YOU BREACH THE TV GLASS INTO ACT 2) */}
        <div ref={warpPortalRef} className={styles['warp-portal']} style={{ opacity: 0 }} aria-hidden="true">
          <div className={styles['warp-static']} />
          <div className={styles['warp-rgb-slices']} />
          <div className={styles['warp-beam']} />
        </div>

        {/* ACT 1 -> ACT 2 INTERLUDE TRANSITION ("WHAT DO YOU WANT TO SEE?") */}
        <div ref={interludeRef} className={styles['interlude-overlay']} style={{ opacity: 0 }} aria-hidden={act !== 1.5}>
          <span className={styles['interlude-kicker']}>Entering the archive · 17 tapes</span>
          <h2 className={styles['interlude-title']}>WHAT DO YOU WANT TO SEE?</h2>
          <span className={styles['interlude-sub']}>Keep scrolling to browse the reel ↓</span>
        </div>

        {/* ACT 2 FLOATING PROJECT TITLE ON THE LEFT SIDE IN DELA GOTHIC (3D BEND ON SCROLL) */}
        <div
          ref={titleOverlayRef}
          className={styles['cassette-title-overlay']}
          style={{ opacity: 0 }}
          aria-hidden={act !== 2}
        >
          <h2 ref={titleHeadingRef} className={styles['cassette-project-title']}>
            {activeWork ? activeWork.name : ''}
          </h2>
        </div>

        {/* ACT 3 MINIMAL ACTION BAR BELOW THE 3D TV (NO VISIT CARD) */}
        <div ref={outroActionsRef} className={styles['outro-action-bar']} style={{ opacity: 0 }}>
          <button
            type="button"
            className={styles['outro-bar-link']}
            onClick={() => handleCopy('huy.nguyen20800@gmail.com', 'email')}
          >
            {copiedType === 'email' ? 'Email Copied ✦' : 'Copy Email'}
          </button>
          <span className={styles['outro-dot']} aria-hidden="true">·</span>
          <button
            type="button"
            className={styles['outro-bar-link']}
            onClick={() => handleCopy('0793736688', 'phone')}
          >
            {copiedType === 'phone' ? 'Phone Copied ✦' : 'Copy Phone'}
          </button>
          <span className={styles['outro-dot']} aria-hidden="true">·</span>
          <a
            href="https://www.linkedin.com/in/huy-nguyen-20820/"
            target="_blank"
            rel="noopener noreferrer"
            className={styles['outro-bar-link']}
          >
            LinkedIn ↗
          </a>
          <span className={styles['outro-dot']} aria-hidden="true">·</span>
          <a
            href="/asset/Nguyen Quoc Huy-CV.pdf"
            download
            className={styles['outro-bar-link']}
          >
            Resume ↓
          </a>
          <span className={styles['outro-dot']} aria-hidden="true">·</span>
          <button
            type="button"
            className={styles['outro-bar-link-gold']}
            onClick={() => scrollToVh(0)}
          >
            Rewind ↑
          </button>
        </div>

        {/* 3D RADIO TUNER HUD (HIDDEN UNTIL TV IS TURNED ON) */}
        {introReady && (act === 1 || act === 3 || radioState.isPlaying) && (
          <div className={styles['radio-hud']} aria-label="FM Stereo Radio Player">
            <div className={styles['radio-hud-meta']}>
              <span className={`${styles['radio-led']} ${radioState.isPlaying ? styles['radio-led-on'] : ''}`} />
              <span className={styles['radio-freq']}>{radioState.track?.freq || '88.5 FM'}</span>
              <span className={styles['radio-track']}>{radioState.track?.title || 'Radio'}</span>
            </div>
            <div className={styles['radio-hud-controls']}>
              <button
                type="button"
                className={styles['radio-btn']}
                onClick={() => radioPlayer.prev(true)}
                aria-label="Previous song"
              >
                ◀
              </button>
              <button
                type="button"
                className={styles['radio-btn-main']}
                onClick={() => radioPlayer.toggle()}
              >
                {radioState.isPlaying ? '■ STOP' : '▶ RADIO'}
              </button>
              <button
                type="button"
                className={styles['radio-btn']}
                onClick={() => radioPlayer.next(true)}
                aria-label="Next song"
              >
                ▶
              </button>
            </div>
          </div>
        )}

        {/* Global Aesthetic Film Grain + Scanlines + Vignette (richer grain on Act 1 intro) */}
        <div className={`${styles['crt-grain']} ${act === 1 ? styles['crt-grain-intro'] : ''}`} aria-hidden="true" />
        <div className={styles['crt-scanlines']} aria-hidden="true" />
        <div className={styles['crt-vignette']} aria-hidden="true" />
        {isGlitching && <div className={styles['crt-static']} aria-hidden="true" />}
      </div>

      {/* ── NATIVE CONTINUOUS SCROLL TRACK (SMOOTH TOP-TO-BOTTOM) ── */}
      {/* Add +100vh for the viewport height itself so max scrollTop reaches TOTAL_VH (100% of Act 3) */}
      <div
        ref={scrollerRef}
        className={styles['native-scroll-track']}
        style={{ overflowY: activeCase ? 'hidden' : 'auto' }}
      >
        <div style={{ height: `${(TOTAL_VH + 1) * 100}vh`, width: '100%' }} />
      </div>
    </div>
  );
}
