import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { buildRoomScene3D } from './RoomScene3D';
import {
  applyCoverCrop,
  createDarkMatteCassette,
  createPlaceholderLabelTexture,
  createSharedCassetteAssets,
  fitStickerToAspect,
} from './CassetteModel';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(t) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Full-viewport (100vw x 100vh) unified Three.js WebGL stage:
 *  - Act 1: Real 3D 80s room + CRT TV dolly-zoom into the screen
 *  - Act 2: Seamless continuous vertical 3D reel of 17 smaller dark matte cassettes
 *           (zero clipping, zero disappearing, Raycaster hover-only 3D tilt)
 *  - Act 3: Dolly-zoom back out into the exact same 3D 80s room
 */
export default function CassetteStage({
  works,
  scrollVhRef,
  act1Vh,
  interludeVh,
  act2Vh,
  act2BreathVh = 0.85,
  act3Vh,
  isPaused = false,
  introReady = true,
  radioState = null,
  onToggleRadio,
  zoomWorkId = null,
  returnTrigger = 0,
  onActiveIndexChange,
  onReelFrame,
  onQualityChange,
  onSelectWork,
  onZoomComplete,
}) {
  const mountRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [isRadioHovered, setIsRadioHovered] = useState(false);
  const [isCigHovered, setIsCigHovered] = useState(false);

  const cameraRef = useRef(null);
  const room3DRef = useRef(null);
  const cassettesRef = useRef([]);
  const zoomedItemRef = useRef(null);
  const smoothFloatRef = useRef(-1.6);
  const introProgressRef = useRef({ value: introReady ? 1 : 0 });
  const radioStateRef = useRef(radioState);
  const isRadioHoveredRef = useRef(false);
  const isCigHoveredRef = useRef(false);
  const onToggleRadioRef = useRef(onToggleRadio);
  const loadedTexturesRef = useRef(new Map());
  const videoElementsRef = useRef(new Map());
  const textureLoaderRef = useRef(null);
  const pointerNdcRef = useRef(new THREE.Vector2(99, 99));
  const lastActivityMsRef = useRef(typeof performance !== 'undefined' ? performance.now() : 0);
  const hoveredIdRef = useRef(null);
  const activeIdxRef = useRef(0);
  const currentActRef = useRef(1);
  const isPausedRef = useRef(isPaused);
  const isModalZoomingRef = useRef(false);
  const isZoomTweenActiveRef = useRef(false);

  const onActiveIndexChangeRef = useRef(onActiveIndexChange);
  const onReelFrameRef = useRef(onReelFrame);
  const onQualityChangeRef = useRef(onQualityChange);
  const onSelectWorkRef = useRef(onSelectWork);
  const onZoomCompleteRef = useRef(onZoomComplete);

  useEffect(() => {
    isPausedRef.current = isPaused;
    if (isPaused) {
      videoElementsRef.current.forEach((vid) => vid.pause());
    } else if (currentActRef.current === 2) {
      const activeWork = works[activeIdxRef.current];
      const activeVid = activeWork ? videoElementsRef.current.get(activeWork.id) : null;
      if (activeVid) activeVid.play().catch(() => { });
    }
  }, [isPaused, works]);

  useEffect(() => {
    radioStateRef.current = radioState;
  }, [radioState]);

  useEffect(() => {
    onToggleRadioRef.current = onToggleRadio;
  }, [onToggleRadio]);

  // Trigger cinematic post-100% dolly-zoom entrance into the 3D 80s room
  useEffect(() => {
    if (!introReady) {
      introProgressRef.current.value = 0;
      return;
    }
    gsap.killTweensOf(introProgressRef.current);
    gsap.fromTo(
      introProgressRef.current,
      { value: 0 },
      { value: 1, duration: 1.35, ease: 'power3.out' }
    );
  }, [introReady]);

  useEffect(() => {
    onActiveIndexChangeRef.current = onActiveIndexChange;
    onReelFrameRef.current = onReelFrame;
    onQualityChangeRef.current = onQualityChange;
    onSelectWorkRef.current = onSelectWork;
    onZoomCompleteRef.current = onZoomComplete;
  }, [onActiveIndexChange, onReelFrame, onQualityChange, onSelectWork, onZoomComplete]);

  // Helper to lazily load & apply zero-distortion cover textures around active index
  const ensureTexturesAround = (centerIdx) => {
    const loader = textureLoaderRef.current;
    if (!loader) return;

    const minI = Math.max(0, centerIdx - 2);
    const maxI = Math.min(works.length - 1, centerIdx + 2);

    for (let i = minI; i <= maxI; i++) {
      const work = works[i];
      const item = cassettesRef.current[i];
      if (!work || !item) continue;

      if (loadedTexturesRef.current.has(work.id)) {
        // Manage video playback: only play nearestIdx
        const vid = videoElementsRef.current.get(work.id);
        if (vid) {
          if (i === centerIdx && !isPausedRef.current && currentActRef.current === 2) {
            vid.play().catch(() => { });
          } else {
            vid.pause();
          }
        }
        continue;
      }

      if (!work.cover) {
        const placeholderTex = createPlaceholderLabelTexture(work, item.coverAspect);
        applyCoverCrop(placeholderTex);
        fitStickerToAspect(item, 16, 10);
        loadedTexturesRef.current.set(work.id, placeholderTex);
        item.coverMaterial.map = placeholderTex;
        item.coverMaterial.needsUpdate = true;
        continue;
      }

      if (work.cover.endsWith('.mp4') || work.cover.endsWith('.webm')) {
        // Reserve entry immediately so we don't duplicate video elements
        loadedTexturesRef.current.set(work.id, null);

        if (work.poster) {
          loader.load(work.poster, (posterTex) => {
            posterTex.colorSpace = THREE.SRGBColorSpace;
            posterTex.anisotropy = 8;
            applyCoverCrop(posterTex);
            if (posterTex.image && !videoElementsRef.current.get(work.id)?.videoWidth) {
              fitStickerToAspect(item, posterTex.image.width, posterTex.image.height);
            }
            if (!item.coverMaterial.map) {
              item.coverMaterial.map = posterTex;
              item.coverMaterial.needsUpdate = true;
            }
            loadedTexturesRef.current.set(`${work.id}_poster`, posterTex);
          });
        }

        const video = document.createElement('video');
        video.src = work.cover;
        video.crossOrigin = 'anonymous';
        video.loop = true;
        video.muted = true;
        video.playsInline = true;
        video.preload = 'metadata';

        const videoTex = new THREE.VideoTexture(video);
        videoTex.colorSpace = THREE.SRGBColorSpace;
        videoTex.minFilter = THREE.LinearFilter;
        videoTex.magFilter = THREE.LinearFilter;
        applyCoverCrop(videoTex);

        const applyVidRatio = () => {
          if (video.videoWidth > 0 && video.videoHeight > 0) {
            fitStickerToAspect(item, video.videoWidth, video.videoHeight);
          }
        };
        video.addEventListener('loadedmetadata', applyVidRatio);
        if (video.videoWidth > 0) applyVidRatio();

        videoElementsRef.current.set(work.id, video);
        loadedTexturesRef.current.set(work.id, videoTex);

        item.coverMaterial.map = videoTex;
        item.coverMaterial.needsUpdate = true;

        if (i === centerIdx && !isPausedRef.current && currentActRef.current === 2) {
          video.play().catch(() => { });
        }
      } else {
        loadedTexturesRef.current.set(work.id, null);
        loader.load(work.cover, (imgTex) => {
          imgTex.colorSpace = THREE.SRGBColorSpace;
          imgTex.anisotropy = 8;
          applyCoverCrop(imgTex);
          if (imgTex.image) {
            fitStickerToAspect(item, imgTex.image.width, imgTex.image.height);
          }
          loadedTexturesRef.current.set(work.id, imgTex);
          item.coverMaterial.map = imgTex;
          item.coverMaterial.needsUpdate = true;
        });
      }
    }

    // Pause any videos outside active window
    videoElementsRef.current.forEach((vid, id) => {
      const activeWork = works[centerIdx];
      if (!activeWork || id !== activeWork.id || isPausedRef.current || currentActRef.current !== 2) {
        vid.pause();
      }
    });
  };

  // ── 1. Initialize Unified Full-Viewport Three.js Scene ─────────
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const blackBg = new THREE.Color(0x000000);
    const standbyFogCol = new THREE.Color(0x000000);
    const activeFogCol = new THREE.Color(0x050811);
    const roomFog = new THREE.FogExp2(0x000000, 0.044);
    const reelFog = new THREE.FogExp2(0x040a1c, 0.058);

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 100);
    camera.position.set(0, 0.38, 9.4);
    cameraRef.current = camera;

    // PERF + RETRO GAME LOOK: disable hardware MSAA and let OS pick low-power GPU
    const nativeDpr = window.devicePixelRatio || 1;
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: 'default',
    });
    renderer.setPixelRatio(Math.min(nativeDpr, 1.0));
    renderer.setSize(width, height);
    // LinearToneMapping guarantees 100% identical lighting between direct render & fisheye renderTarget
    // so we ONLY allocate/run the post-process pass while actively fisheye-zooming (huge GPU savings!)
    renderer.toneMapping = THREE.LinearToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    // ── Lossless 16-bit HalfFloat Fisheye + Peripheral Lens Blur Target (ONLY runs while fisheyeStrength > 0.005!) ──
    const renderTarget = new THREE.WebGLRenderTarget(
      Math.max(1, width),
      Math.max(1, height),
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.HalfFloatType,
        samples: 0,
      }
    );
    const postScene = new THREE.Scene();
    const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const fisheyeMat = new THREE.ShaderMaterial({
      transparent: false,
      depthTest: false,
      depthWrite: false,
      toneMapped: true,
      uniforms: {
        tDiffuse: { value: renderTarget.texture },
        uDistortion: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float uDistortion;
        varying vec2 vUv;

        void main() {
          vec3 col;
          float k = uDistortion;
          if (k <= 0.0005) {
            col = texture2D(tDiffuse, vUv).rgb;
          } else {
            vec2 c = vUv * 2.0 - 1.0;
            float r2 = dot(c, c);
            vec2 warped = c * (1.0 + k * r2 + k * 0.28 * r2 * r2);
            warped /= (1.0 + k * 0.58);
            vec2 uv = warped * 0.5 + 0.5;
            vec2 ca = c * r2 * k * 0.012;

            // Subtle peripheral lens softness (keeps center CRT TV razor-sharp, softens outer room objects in linear HDR)
            float edgeMask = smoothstep(0.18, 0.95, r2);
            float blurR = edgeMask * k * 0.011;
            if (blurR > 0.0004) {
              vec3 c0 = vec3(
                texture2D(tDiffuse, clamp(uv + ca, 0.0, 1.0)).r,
                texture2D(tDiffuse, clamp(uv, 0.0, 1.0)).g,
                texture2D(tDiffuse, clamp(uv - ca, 0.0, 1.0)).b
              );
              vec3 c1 = texture2D(tDiffuse, clamp(uv + vec2(blurR, blurR * 0.6), 0.0, 1.0)).rgb;
              vec3 c2 = texture2D(tDiffuse, clamp(uv + vec2(-blurR, blurR * 0.6), 0.0, 1.0)).rgb;
              vec3 c3 = texture2D(tDiffuse, clamp(uv + vec2(blurR, -blurR * 0.6), 0.0, 1.0)).rgb;
              vec3 c4 = texture2D(tDiffuse, clamp(uv + vec2(-blurR, -blurR * 0.6), 0.0, 1.0)).rgb;
              col = c0 * 0.36 + (c1 + c2 + c3 + c4) * 0.16;
            } else {
              col = vec3(
                texture2D(tDiffuse, clamp(uv + ca, 0.0, 1.0)).r,
                texture2D(tDiffuse, clamp(uv, 0.0, 1.0)).g,
                texture2D(tDiffuse, clamp(uv - ca, 0.0, 1.0)).b
              );
            }
          }

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    const postQuadGeo = new THREE.PlaneGeometry(2, 2);
    const postQuad = new THREE.Mesh(postQuadGeo, fisheyeMat);
    postScene.add(postQuad);

    textureLoaderRef.current = new THREE.TextureLoader();

    // Global soft ambient fill
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.65);
    scene.add(ambient);

    // ── Build Act 1 & Act 3 Real 3D 80s Room + Camera-Attached POV Cigarette ──
    const room3D = buildRoomScene3D();
    room3DRef.current = room3D;
    scene.add(room3D.group);
    scene.add(camera);
    camera.add(room3D.povGroup);

    // ── Build Act 2 Seamless Vertical Reel of 17 Smaller Dark Matte Cassettes ──
    const reelGroup = new THREE.Group();
    reelGroup.visible = false;
    scene.add(reelGroup);

    // Studio lights specifically for Act 2 dark matte edge reflections
    const reelLights = new THREE.Group();
    const keyLight = new THREE.DirectionalLight(0xffe4a3, 2.35);
    keyLight.position.set(4.5, 5.0, 6.5);
    reelLights.add(keyLight);

    const rimCyan = new THREE.DirectionalLight(0x38bdf8, 1.9);
    rimCyan.position.set(-5.5, -2.5, 4.0);
    reelLights.add(rimCyan);

    const rimGold = new THREE.PointLight(0xffd269, 2.2, 18);
    rimGold.position.set(3.4, 1.5, 4.2);
    reelLights.add(rimGold);

    const reelFill = new THREE.AmbientLight(0xdbeafe, 0.65);
    reelLights.add(reelFill);
    reelGroup.add(reelLights);

    const sharedAssets = createSharedCassetteAssets();
    const cassetteItems = works.map((w, idx) => {
      const c = createDarkMatteCassette(sharedAssets, w.id, w, idx);
      c.group.position.set(0, -idx * 3.35, -6);
      reelGroup.add(c.group);
      return {
        ...c,
        workId: w.id,
        hoverRotX: 0,
        hoverRotY: 0,
        hoverZ: 0,
        discSlide: 0,
      };
    });
    cassettesRef.current = cassetteItems;

    // Preload initial first few cassette covers quietly
    ensureTexturesAround(0);

    const raycaster = new THREE.Raycaster();

    // PERF: hover raycasts are throttled to ~30Hz and only run when the pointer or the scene actually moved
    let lastRayT = 0;
    let lastRayX = 999;
    let lastRayY = 999;
    let lastRayKey = -999;
    const shouldRaycast = (nowMs, key) => {
      const p = pointerNdcRef.current;
      if (nowMs - lastRayT < 33) return false;
      if (p.x === lastRayX && p.y === lastRayY && Math.abs(key - lastRayKey) < 0.0008) return false;
      lastRayT = nowMs;
      lastRayX = p.x;
      lastRayY = p.y;
      lastRayKey = key;
      return true;
    };

    // ── Adaptive Performance & Power Governor ───────────────────
    // Caps Retina DPR to 1.5 max & caps frame rate to ~50fps on High (prevents 120Hz ProMotion GPU spikes!)
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const cores = navigator.hardwareConcurrency || 8;
    const memGb = navigator.deviceMemory || 8;
    let tier = reducedMotion || cores <= 4 || memGb <= 4 ? 1 : 2;
    let minFrameMs = 20;
    let perfAccum = 0;
    let perfFrames = 0;
    let perfBadWindows = 0;
    let perfWarmup = 150;

    const applyTier = (t) => {
      tier = t;
      // Cap DPR to 1.0 max on all tiers — cuts Retina GPU shading load by 75% while keeping retro-game crispness!
      renderer.setPixelRatio(1);
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      renderer.setSize(w, h);
      const rtScale = t >= 2 ? 1.0 : t === 1 ? 0.85 : 0.72;
      renderTarget.dispose();
      renderTarget.samples = 0;
      renderTarget.setSize(Math.max(1, Math.floor(w * rtScale)), Math.max(1, Math.floor(h * rtScale)));
      room3D.setQuality(t);
      if (onQualityChangeRef.current) onQualityChangeRef.current(t);
    };
    applyTier(tier);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        const rtScale = tier >= 2 ? 1.0 : tier === 1 ? 0.85 : 0.72;
        renderTarget.setSize(Math.max(1, Math.floor(w * rtScale)), Math.max(1, Math.floor(h * rtScale)));
      }
    });
    resizeObserver.observe(container);

    // ── Single Persistent 60fps RAF Loop ───────────────────────
    let rafId = 0;
    const clock = new THREE.Clock();
    let elapsed = 0;
    let smoothFloat = -1.6;
    smoothFloatRef.current = smoothFloat;
    let lastFov = 52;
    let prevAct = 1;

    // Pause videos & WebGL rendering automatically when the user switches browser tabs
    let isTabHidden = document.hidden;
    const onVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (isTabHidden) {
        videoElementsRef.current.forEach((vid) => vid.pause());
      } else if (!isPausedRef.current && currentActRef.current === 2) {
        const activeWork = works[activeIdxRef.current];
        const activeVid = activeWork ? videoElementsRef.current.get(activeWork.id) : null;
        if (activeVid) activeVid.play().catch(() => { });
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const animate = () => {
      rafId = requestAnimationFrame(animate);

      // Pause all WebGL GPU work when tab is hidden or full-screen project modal is open & stationary
      if (isTabHidden || (isPausedRef.current && !isZoomTweenActiveRef.current)) {
        clock.getDelta(); // keep clock delta fresh so resume never jumps
        return;
      }

      const nowMs = performance.now();

      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      elapsed += dt;

      // Governor: sample real frame times (skip warmup & tab-switch hitches), drop a tier after 2 slow windows
      if (perfWarmup > 0) {
        perfWarmup -= 1;
      } else if (rawDt < 0.25 && tier > 0 && !isZoomTweenActiveRef.current) {
        perfAccum += rawDt;
        perfFrames += 1;
        if (perfFrames >= 90) {
          const avg = perfAccum / perfFrames;
          perfBadWindows = avg > 0.026 ? perfBadWindows + 1 : 0;
          perfAccum = 0;
          perfFrames = 0;
          if (perfBadWindows >= 2) {
            perfBadWindows = 0;
            perfWarmup = 60;
            applyTier(tier - 1);
          }
        }
      }
      const sv = scrollVhRef.current || 0;
      const interludeEnd = act1Vh + interludeVh;
      const act2End = interludeEnd + act2Vh;

      let act = 1;
      if (sv >= act2End) act = 3;
      else if (sv >= act1Vh) act = 2; // Interlude + Reel share one continuous 3D fly-up space!

      const actChanged = act !== prevAct;
      prevAct = act;
      currentActRef.current = act;

      let fisheyeStrength = 0;
      let needsRender = true;

      if (!isModalZoomingRef.current) {
        if (act === 1) {
          const e = smoothstep(sv / act1Vh);
          const introE = introProgressRef.current.value;
          roomFog.color.copy(standbyFogCol).lerp(activeFogCol, introE);
          scene.background = blackBg;
          scene.fog = roomFog;
          room3D.group.visible = true;
          reelGroup.visible = false;
          // Dim dark unlit ambient during standby -> warms up cleanly when user clicks "TURN ON THE TV"!
          ambient.intensity = lerp(0.11, 0.65, introE);
          room3D.update(elapsed, 'intro', pointerNdcRef.current, radioStateRef.current, introE, e, isCigHoveredRef.current);
          const introZ = lerp(2.2, 0, introE) * (1 - e);
          const introFov = lerp(12, 0, introE) * (1 - e);

          // Dramatic fisheye lens barrel distortion builds smoothly as you scroll & zoom into the TV!
          fisheyeStrength = Math.pow(e, 0.85) * 0.48;

          // 1st page 3D room stays steady on mouse hover — only the interactive lighting sweeps!
          const breathY = Math.sin(elapsed * 1.15) * 0.03 * (1 - e);

          camera.position.x = lerp(0, -0.22, e);
          camera.position.y = lerp(0.74, 0.71, e) + breathY;
          camera.position.z = lerp(9.4, 1.45, e) + introZ;

          const nextFov = lerp(52, 24, e) + introFov + Math.sin(e * Math.PI) * 14;
          if (Math.abs(nextFov - lastFov) > 0.01) {
            camera.fov = nextFov;
            camera.updateProjectionMatrix();
            lastFov = nextFov;
          }

          // Raycast 3D Radio & Interactive POV Cigarette in Act 1
          if (!isPausedRef.current && e < 0.35 && pointerNdcRef.current.x <= 1.5) {
            if (shouldRaycast(nowMs, sv)) {
              camera.updateMatrixWorld();
              raycaster.setFromCamera(pointerNdcRef.current, camera);
              const rHits = raycaster.intersectObjects(room3D.radioHitTargets, false);
              const overRadio = rHits.length > 0;
              if (overRadio !== isRadioHoveredRef.current) {
                isRadioHoveredRef.current = overRadio;
                setIsRadioHovered(overRadio);
              }
              const cHits = raycaster.intersectObjects(room3D.cigHitTargets, false);
              const overCig = cHits.length > 0;
              if (overCig !== isCigHoveredRef.current) {
                isCigHoveredRef.current = overCig;
                setIsCigHovered(overCig);
              }
            }
          } else {
            if (isRadioHoveredRef.current) {
              isRadioHoveredRef.current = false;
              setIsRadioHovered(false);
            }
            if (isCigHoveredRef.current) {
              isCigHoveredRef.current = false;
              setIsCigHovered(false);
            }
          }

          if (actChanged) ensureTexturesAround(0);
        } else if (act === 2) {
          scene.background = null;
          scene.fog = reelFog;
          ambient.intensity = 0.65;
          room3D.group.visible = false;
          room3D.povGroup.visible = false;
          reelGroup.visible = true;

          // Continuous float from -1.55 (interlude) -> 0..16 (all 17 discs) -> breath pause on last disc -> graceful fly-away
          const reelOnlyVh = Math.max(act2Vh - act2BreathVh, 1);
          const svInAct2 = sv - interludeEnd;
          let targetFloat;
          if (sv < interludeEnd) {
            targetFloat = lerp(-1.55, 0, clamp((sv - act1Vh) / interludeVh, 0, 1));
          } else if (svInAct2 <= reelOnlyVh) {
            targetFloat = (svInAct2 / reelOnlyVh) * (works.length - 1);
          } else {
            // Breath space after the last project: linger briefly on project 17, then glide it up out of view before Act 3
            const breathProg = clamp((svInAct2 - reelOnlyVh) / Math.max(act2BreathVh, 0.1), 0, 1);
            const exitPull = clamp((breathProg - 0.35) / 0.65, 0, 1);
            targetFloat = (works.length - 1) + exitPull * 1.45;
          }

          // Frame-rate independent snappy smooth follow (responsive on 60Hz & 120Hz displays)
          const scrollSmooth = 1 - Math.exp(-14 * dt);
          if (actChanged) {
            smoothFloat = targetFloat;
          } else {
            smoothFloat += (targetFloat - smoothFloat) * scrollSmooth;
          }
          smoothFloatRef.current = smoothFloat;

          camera.position.set(0, 0, 8.8);
          if (Math.abs(38 - lastFov) > 0.01) {
            camera.fov = 38;
            camera.updateProjectionMatrix();
            lastFov = 38;
          }
          reelLights.position.set(0, 0, 0);

          const nearestIdx = clamp(Math.round(smoothFloat), 0, works.length - 1);
          const inActiveTapeZone = smoothFloat > -0.45 && smoothFloat < works.length - 0.35;

          if (nearestIdx !== activeIdxRef.current || actChanged) {
            activeIdxRef.current = nearestIdx;
            ensureTexturesAround(nearestIdx);
            if (onActiveIndexChangeRef.current) {
              onActiveIndexChangeRef.current(nearestIdx);
            }
          }

          // Raycaster hover hit-test on nearby visible discs
          if (!isPausedRef.current && inActiveTapeZone && pointerNdcRef.current.x <= 1.5) {
            if (shouldRaycast(nowMs, smoothFloat)) {
              raycaster.setFromCamera(pointerNdcRef.current, camera);
              const nearbyTargets = [];
              for (let i = Math.max(0, nearestIdx - 2); i <= Math.min(works.length - 1, nearestIdx + 2); i++) {
                nearbyTargets.push(...cassetteItems[i].hitTargets);
              }
              const hits = raycaster.intersectObjects(nearbyTargets, false);
              const hitWorkId = hits.length > 0 ? hits[0].object.userData.workId : null;
              if (hitWorkId !== hoveredIdRef.current) {
                hoveredIdRef.current = hitWorkId;
                setHoveredId(hitWorkId);
              }
            }
          } else if (hoveredIdRef.current !== null) {
            hoveredIdRef.current = null;
            setHoveredId(null);
          }

          // Position all 17 compact CD jewel cases along a dramatic 3D depth-of-field fly-up arc!
          const desktopOffsetX = camera.aspect > 1.25 ? 1.25 : 0;
          const hoverSmooth = 1 - Math.exp(-14 * dt);
          const discSmooth = 1 - Math.exp(-12 * dt);

          let isMoving = actChanged || Math.abs(targetFloat - smoothFloat) > 0.0012;
          const activeWorkObj = works[nearestIdx];
          const activeVidEl = activeWorkObj ? videoElementsRef.current.get(activeWorkObj.id) : null;
          if (activeVidEl && !activeVidEl.paused) isMoving = true;

          for (let i = 0; i < cassetteItems.length; i++) {
            const c = cassetteItems[i];
            const d = i - smoothFloat; // 0 = centered hero, >0 = rising from below, <0 = flying up above
            const absD = Math.abs(d);

            if (absD > 5.2) {
              c.group.visible = false;
              continue;
            }
            c.group.visible = true;

            const isHovered = !isPausedRef.current && inActiveTapeZone && c.workId === hoveredIdRef.current;
            const targetHoverY = isHovered ? pointerNdcRef.current.x * 0.32 : 0;
            const targetHoverX = isHovered ? -pointerNdcRef.current.y * 0.2 : 0;
            const targetHoverZ = isHovered ? 0.55 : 0;

            if (
              isHovered ||
              Math.abs(targetHoverX - c.hoverRotX) > 0.0008 ||
              Math.abs(targetHoverY - c.hoverRotY) > 0.0008 ||
              Math.abs(targetHoverZ - c.hoverZ) > 0.001
            ) {
              isMoving = true;
            }

            c.hoverRotX += (targetHoverX - c.hoverRotX) * hoverSmooth;
            c.hoverRotY += (targetHoverY - c.hoverRotY) * hoverSmooth;
            c.hoverZ += (targetHoverZ - c.hoverZ) * hoverSmooth;

            const focusPull = Math.exp(-absD * absD * 2.2);
            const posY = -d * 2.95;
            const posZ = focusPull * 0.4 - Math.pow(absD, 1.32) * 2.45 + c.hoverZ;
            const posX = desktopOffsetX + Math.sin(d * 0.72) * 0.44 * (1 - focusPull);

            const arcRotX = clamp(d, -2.5, 2.5) * 0.36 * (1 - focusPull * 0.92);
            const arcRotY = Math.sin(d * 0.65) * 0.24 * (1 - focusPull);

            const coverLum = lerp(0.54, 1.0, focusPull);
            c.coverMaterial.color.setRGB(coverLum, coverLum, coverLum);

            if (c.discMesh) {
              const targetDiscSlide = isHovered ? 1 : 0;
              if (Math.abs(targetDiscSlide - c.discSlide) > 0.002) isMoving = true;
              c.discSlide += (targetDiscSlide - c.discSlide) * discSmooth;
              c.discMesh.position.x = 0.42 + c.discSlide * 0.48;
              if (c.discSlide > 0.02) {
                c.discMesh.rotation.z -= 1.45 * dt * c.discSlide;
                isMoving = true;
              }
            }

            c.group.position.set(posX, posY, posZ);
            c.group.rotation.set(arcRotX + c.hoverRotX, arcRotY + c.hoverRotY, 0);
          }

          needsRender = isMoving;

          if (onReelFrameRef.current) {
            onReelFrameRef.current({
              act: 2,
              smoothFloat,
              nearestIdx,
              isZooming: false,
            });
          }
        } else {
          // Act 3: Dolly back out into the EXACT same 3D 80s Room WITH the lit interactive POV cigarette!
          roomFog.color.copy(activeFogCol);
          scene.background = blackBg;
          scene.fog = roomFog;
          ambient.intensity = 0.65;
          room3D.group.visible = true;
          reelGroup.visible = false;

          const e3 = smoothstep(clamp((sv - act2End) / act3Vh, 0, 1));
          room3D.update(elapsed, 'contact', pointerNdcRef.current, radioStateRef.current, 1, 1 - e3, isCigHoveredRef.current);
          fisheyeStrength = Math.pow(1 - e3, 0.85) * 0.42;
          const breathY = Math.sin(elapsed * 1.15) * 0.028 * e3;

          camera.position.x = lerp(-0.22, 0, e3);
          camera.position.y = lerp(0.71, 0.74, e3) + breathY;
          camera.position.z = lerp(1.5, 9.2, e3);

          const nextFov = lerp(24, 50, e3) + Math.sin(e3 * Math.PI) * 12;
          if (Math.abs(nextFov - lastFov) > 0.01) {
            camera.fov = nextFov;
            camera.updateProjectionMatrix();
            lastFov = nextFov;
          }

          if (!isPausedRef.current && e3 > 0.6 && pointerNdcRef.current.x <= 1.5) {
            if (shouldRaycast(nowMs, sv)) {
              camera.updateMatrixWorld();
              raycaster.setFromCamera(pointerNdcRef.current, camera);
              const rHits = raycaster.intersectObjects(room3D.radioHitTargets, false);
              const overRadio = rHits.length > 0;
              if (overRadio !== isRadioHoveredRef.current) {
                isRadioHoveredRef.current = overRadio;
                setIsRadioHovered(overRadio);
              }
              const cHits = raycaster.intersectObjects(room3D.cigHitTargets, false);
              const overCig = cHits.length > 0;
              if (overCig !== isCigHoveredRef.current) {
                isCigHoveredRef.current = overCig;
                setIsCigHovered(overCig);
              }
            }
          } else {
            if (isRadioHoveredRef.current) {
              isRadioHoveredRef.current = false;
              setIsRadioHovered(false);
            }
            if (isCigHoveredRef.current) {
              isCigHoveredRef.current = false;
              setIsCigHovered(false);
            }
          }
          if (actChanged) {
            videoElementsRef.current.forEach((vid) => vid.pause());
          }
        }
      }

      if (isModalZoomingRef.current || act !== 2) {
        if (onReelFrameRef.current) {
          onReelFrameRef.current({
            act,
            smoothFloat,
            nearestIdx: activeIdxRef.current,
            isZooming: isModalZoomingRef.current,
          });
        }
      }

      // Keep Act 1 & Act 3 continuously on the same HDR post-process pass (even at uDistortion = 0)
      // so starting to scroll NEVER switches render paths or pops the lighting!
      // Skip redundant WebGL draw calls in Act 2 when the scene is completely still (0% idle GPU!)
      if (!needsRender && !isZoomTweenActiveRef.current) {
        return;
      }

      // Keep Act 1 & Act 3 permanently on ONE unified linear-HDR renderTarget -> postScene path
      // (even at uDistortion = 0, which uses a single fast 1-tap lookup) so scrolling step 1
      // NEVER switches alpha-blending color spaces (sRGB vs Linear) or pops TV screen brightness!
      if (act === 1 || act === 3) {
        fisheyeMat.uniforms.uDistortion.value = fisheyeStrength;
        renderer.setRenderTarget(renderTarget);
        renderer.clear();
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        renderer.render(postScene, postCamera);
      } else {
        renderer.render(scene, camera);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver.disconnect();
      renderTarget.dispose();
      postQuadGeo.dispose();
      fisheyeMat.dispose();
      videoElementsRef.current.forEach((vid) => {
        vid.pause();
        vid.src = '';
      });
      videoElementsRef.current.clear();
      loadedTexturesRef.current.forEach((tex) => {
        if (tex) tex.dispose();
      });
      loadedTexturesRef.current.clear();
      cassetteItems.forEach((c) => c.dispose());
      sharedAssets.dispose();
      room3D.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      cassettesRef.current = [];
      cameraRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [works, act1Vh, interludeVh, act2Vh, act3Vh]);

  // ── 2. Smoothly Fly Clicked CD Into Camera Center on Click ────
  useEffect(() => {
    if (!zoomWorkId || !cameraRef.current) return;
    const itemIdx = cassettesRef.current.findIndex((c) => c.workId === zoomWorkId);
    const item = itemIdx >= 0 ? cassettesRef.current[itemIdx] : null;
    if (!item) {
      if (onZoomCompleteRef.current) onZoomCompleteRef.current();
      return;
    }

    zoomedItemRef.current = { item, index: itemIdx };
    isModalZoomingRef.current = true;
    isZoomTweenActiveRef.current = true;

    const targets = [item.group.position, item.group.rotation];
    if (item.discMesh) targets.push(item.discMesh.position);
    gsap.killTweensOf(targets);

    // Brighten clicked CD cover to full luminance as it flies into the camera lens
    item.coverMaterial.color.setRGB(1, 1, 1);

    const tl = gsap.timeline({
      onComplete: () => {
        isZoomTweenActiveRef.current = false;
        if (onZoomCompleteRef.current) onZoomCompleteRef.current();
      },
    });

    tl.to(item.group.rotation, { x: 0, y: 0, z: 0, duration: 0.36, ease: 'power3.out' }, 0);
    if (item.discMesh) {
      tl.to(item.discMesh.position, { x: 0.42, duration: 0.24, ease: 'power2.out' }, 0);
    }
    tl.to(item.group.position, {
      x: 0,
      y: 0,
      z: 6.3,
      duration: 0.42,
      ease: 'power3.inOut',
    }, 0);
  }, [zoomWorkId]);

  // ── 3. Smoothly Fly CD Back Into Its Exact Place on Modal Exit ─
  useEffect(() => {
    if (!returnTrigger || !cameraRef.current) return;
    const zoomed = zoomedItemRef.current;
    if (!zoomed || !zoomed.item) {
      isModalZoomingRef.current = false;
      isZoomTweenActiveRef.current = false;
      return;
    }

    const { item, index } = zoomed;
    const camera = cameraRef.current;
    isModalZoomingRef.current = true;
    isZoomTweenActiveRef.current = true;

    // Reset hover offsets so the CD lands cleanly in its resting stack slot
    item.hoverRotX = 0;
    item.hoverRotY = 0;
    item.hoverZ = 0;
    item.discSlide = 0;

    // Compute exact resting coordinates in the 3D depth stack for zero-snap handoff
    const d = index - smoothFloatRef.current;
    const absD = Math.abs(d);
    const focusPull = Math.exp(-absD * absD * 2.2);
    const desktopOffsetX = camera.aspect > 1.25 ? 1.25 : 0;
    const restX = desktopOffsetX + Math.sin(d * 0.72) * 0.44 * (1 - focusPull);
    const restY = -d * 2.95;
    const restZ = focusPull * 0.4 - Math.pow(absD, 1.32) * 2.45;
    const restRotX = clamp(d, -2.5, 2.5) * 0.36 * (1 - focusPull * 0.92);
    const restRotY = Math.sin(d * 0.65) * 0.24 * (1 - focusPull);

    gsap.killTweensOf([item.group.position, item.group.rotation]);

    const tl = gsap.timeline({
      onComplete: () => {
        zoomedItemRef.current = null;
        isZoomTweenActiveRef.current = false;
        isModalZoomingRef.current = false;
      },
    });

    tl.to(item.group.position, {
      x: restX,
      y: restY,
      z: restZ,
      duration: 0.44,
      ease: 'power3.out',
    }, 0);
    tl.to(item.group.rotation, {
      x: restRotX,
      y: restRotY,
      z: 0,
      duration: 0.44,
      ease: 'power3.out',
    }, 0);
  }, [returnTrigger]);

  const handlePointerMove = (e) => {
    const container = mountRef.current;
    if (!container) return;
    lastActivityMsRef.current = performance.now();
    const rect = container.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerNdcRef.current.set(nx, ny);
  };

  const handlePointerLeave = () => {
    pointerNdcRef.current.set(99, 99);
    if (hoveredIdRef.current !== null) {
      hoveredIdRef.current = null;
      setHoveredId(null);
    }
    if (isRadioHoveredRef.current) {
      isRadioHoveredRef.current = false;
      setIsRadioHovered(false);
    }
    if (isCigHoveredRef.current) {
      isCigHoveredRef.current = false;
      setIsCigHovered(false);
    }
  };

  const handleClick = () => {
    if (isCigHoveredRef.current && room3DRef.current) {
      room3DRef.current.triggerCigarettePuff();
      return;
    }
    if (isRadioHoveredRef.current && onToggleRadioRef.current) {
      onToggleRadioRef.current();
      return;
    }
    if (hoveredIdRef.current && onSelectWorkRef.current) {
      onSelectWorkRef.current(hoveredIdRef.current);
    }
  };

  return (
    <div
      ref={mountRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        cursor: hoveredId || isRadioHovered || isCigHovered ? 'pointer' : 'default',
        pointerEvents: 'auto',
      }}
    />
  );
}
