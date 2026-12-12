import { useEffect, useState, useRef, Suspense } from 'react'
import gsap from 'gsap'
import CloseButton from '../ui/CloseButton'
import { CASE_MODAL_COMPONENTS } from './caseRegistry'
import styles from './BlogModal.module.css'

export default function BlogModal({ activeCase, isTVMode = false, onCloseStart, onClose }) {
  const [localCase, setLocalCase] = useState(null)
  const modalRef = useRef(null)
  const containerRef = useRef(null)
  const scrollRef = useRef(null)
  const closeRef = useRef(null)
  const progressBarRef = useRef(null)
  const isClosingRef = useRef(false)

  // Sync activeCase → localCase on open
  useEffect(() => {
    if (activeCase) {
      isClosingRef.current = false
      setLocalCase(activeCase)
      if (containerRef.current) {
        containerRef.current.scrollTop = 0
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(0)'
      }
    }
  }, [activeCase])

  // Micro-scroll reading progress bar (GPU-composited scaleX, zero React re-renders)
  useEffect(() => {
    const el = containerRef.current
    const bar = progressBarRef.current
    if (!el || !bar || !localCase) return

    let rafId = null
    const updateProgress = () => {
      rafId = null
      const maxScroll = el.scrollHeight - el.clientHeight
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollTop / maxScroll)) : 0
      bar.style.transform = `scaleX(${ratio})`
    }

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateProgress)
      }
    }

    bar.style.transform = 'scaleX(0)'
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      el.removeEventListener('scroll', onScroll)
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  }, [localCase])

  // Modal open: single GPU-composited shell animation (waits 1 rAF after paint so frame 1 never stutters)
  useEffect(() => {
    if (!localCase || !modalRef.current || !containerRef.current) return

    const shell = modalRef.current
    const container = containerRef.current
    gsap.killTweensOf([shell, container, scrollRef.current, closeRef.current])
    container.style.pointerEvents = 'auto'

    if (scrollRef.current) {
      gsap.set(scrollRef.current, { y: 0, scale: 1, opacity: 1 })
    }
    if (closeRef.current) {
      gsap.set(closeRef.current, { y: 0, scale: 1, opacity: 1, pointerEvents: 'auto' })
    }

    if (isTVMode) {
      gsap.set(shell, { opacity: 0, scale: 1.02, force3D: true })
      const rafId = requestAnimationFrame(() => {
        gsap.to(shell, {
          opacity: 1,
          scale: 1,
          duration: 0.2,
          ease: 'power2.out',
          force3D: true,
        })
      })
      return () => cancelAnimationFrame(rafId)
    }

    gsap.set(shell, { opacity: 1, scale: 1 })
    container.style.opacity = '1'
  }, [localCase, isTVMode])

  const handleClose = () => {
    if (isClosingRef.current || !modalRef.current || !containerRef.current) return
    isClosingRef.current = true

    const shell = modalRef.current
    const container = containerRef.current

    // Disable pointer-events immediately and kill any active open tweens
    container.style.pointerEvents = 'none'
    if (closeRef.current) closeRef.current.style.pointerEvents = 'none'
    gsap.killTweensOf([shell, container, scrollRef.current, closeRef.current])

    if (isTVMode) {
      // Trigger CRT glitch burst immediately, dissolve modal swiftly underneath, then fly CD back into place
      if (onCloseStart) onCloseStart()
      gsap.to(shell, {
        scale: 0.96,
        opacity: 0,
        duration: 0.15,
        ease: 'power2.in',
        force3D: true,
        onComplete: () => {
          setLocalCase(null)
          onClose()
        },
      })
      return
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setLocalCase(null)
        onClose()
      },
    })

    if (closeRef.current) {
      tl.to(closeRef.current, {
        y: -18,
        opacity: 0,
        scale: 0.85,
        duration: 0.2,
        ease: 'power2.in',
        force3D: true,
      }, 0)
    }

    if (scrollRef.current) {
      tl.to(scrollRef.current, {
        y: 40,
        scale: 0.985,
        opacity: 0,
        duration: 0.26,
        ease: 'power2.in',
        force3D: true,
      }, 0.03)
    }

    tl.to(shell, {
      opacity: 0,
      duration: 0.22,
      ease: 'power2.out',
    }, 0.1)
  }

  // Close on Escape (skip if Smooth Lightbox is currently open and handles Escape first)
  useEffect(() => {
    if (!localCase) return
    const handler = (e) => {
      if (e.key === 'Escape' && !window.__portfolioLightboxOpen) {
        handleClose()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localCase])

  // Ensure native wheel & touch scrolling is never captured or cancelled by window-level listeners
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const stopProp = (e) => {
      e.stopPropagation()
    }
    el.addEventListener('wheel', stopProp, { passive: true })
    el.addEventListener('touchmove', stopProp, { passive: true })
    return () => {
      el.removeEventListener('wheel', stopProp)
      el.removeEventListener('touchmove', stopProp)
    }
  }, [localCase])

  if (!localCase) return null

  const ContentComponent = CASE_MODAL_COMPONENTS[localCase]

  return (
    <div ref={modalRef} className={styles['modal-shell']} data-lenis-prevent data-tv-modal={isTVMode ? 'true' : 'false'}>
      {/* Micro-Scroll Progress Bar */}
      <div className={`${styles['scroll-progress-track']} ${isTVMode ? styles['tv-progress-track'] : ''}`} aria-hidden="true">
        <div ref={progressBarRef} className={`${styles['scroll-progress-fill']} ${isTVMode ? styles['tv-progress-fill'] : ''}`} />
      </div>

      <div className="blog-close" ref={closeRef}>
        <CloseButton onClick={handleClose} label={isTVMode ? 'Back to TV' : 'Close'} />
      </div>

      {/* Fixed CRT Filter Overlay (scanlines, film grain, glitch sweep & edge vignette) */}
      {isTVMode && (
        <div className={styles['tv-crt-overlay']} aria-hidden="true">
          <div className={styles['tv-crt-grain']} />
          <div className={styles['tv-crt-scanlines']} />
          <div className={styles['tv-crt-glitch-bar']} />
          <div className={styles['tv-crt-vignette']} />
        </div>
      )}

      {/* Native scrolling modal container */}
      <div
        className={`${styles['blog-overlay']} ${isTVMode ? styles['tv-blog-overlay'] : ''} ${activeCase ? styles.open : ''}`}
        ref={containerRef}
        data-lenis-prevent
      >
        <div className={styles['blog-body']} ref={scrollRef} data-lenis-prevent>
          {ContentComponent ? (
            <Suspense fallback={<div style={{ padding: '60px', color: 'var(--text3)', textAlign: 'center' }}>Loading…</div>}>
              <ContentComponent />
            </Suspense>
          ) : (
            <div style={{ padding: '60px', color: 'var(--text3)' }}>Case not found.</div>
          )}
          {/* Bottom spacer so content doesn't end flush at the Lenis scroll limit */}
          <div style={{ height: '32px', width: '100%', flexShrink: 0 }} aria-hidden="true"></div>
        </div>
      </div>
    </div>
  )
}
