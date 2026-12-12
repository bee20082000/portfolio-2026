import { useEffect, useRef, useState, useCallback } from 'react'
import gsap from 'gsap'
import { radioPlayer } from '../tv/radioPlayer'
import styles from './LoadingScreen.module.css'

/**
 * Lightweight transparent standby HUD sitting directly over the unified Act 1 3D scene:
 *  - While loading: the 3D 80s room is dim & dark, the TV is pitch-black with no text,
 *    and the 3D POV cigarette is held unlit in the bottom-right foreground.
 *  - Clicking "▶ TURN ON THE TV" fades this HUD away, glitches the TV screen to life,
 *    powers on the room lights, and ignites the 3D POV cigarette right in Act 1!
 */
export default function LoadingScreen({ onReveal, onDone }) {
  const overlayRef = useRef(null)
  const uiRef = useRef(null)
  const hasEnteredRef = useRef(false)

  const [percent, setPercent] = useState(0)
  const [isReady, setIsReady] = useState(false)

  const onRevealRef = useRef(onReveal)
  const onDoneRef = useRef(onDone)

  useEffect(() => { onRevealRef.current = onReveal }, [onReveal])
  useEffect(() => { onDoneRef.current = onDone }, [onDone])

  useEffect(() => {
    const counter = { val: 0 }
    const tween = gsap.to(counter, {
      val: 100,
      duration: 1.05,
      ease: 'steps(20)',
      onUpdate: () => {
        setPercent(Math.round(counter.val))
      },
      onComplete: () => {
        setPercent(100)
        setIsReady(true)
      },
    })
    return () => tween.kill()
  }, [])

  const handleEnter = useCallback(() => {
    if (hasEnteredRef.current || !overlayRef.current) return
    hasEnteredRef.current = true

    // Start javajife.mp3 directly inside the user click/keydown gesture so browsers never block autoplay
    radioPlayer.play()

    if (onRevealRef.current) onRevealRef.current()

    const tl = gsap.timeline({
      onComplete: () => {
        if (onDoneRef.current) onDoneRef.current()
      },
    })

    if (uiRef.current) {
      tl.to(uiRef.current, {
        opacity: 0,
        y: 12,
        duration: 0.2,
        ease: 'power2.in',
        force3D: true,
      }, 0)
    }

    tl.to(overlayRef.current, {
      opacity: 0,
      duration: 0.42,
      ease: 'power2.inOut',
      force3D: true,
    }, 0.06)
  }, [])

  useEffect(() => {
    if (!isReady) return
    const onKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleEnter()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isReady, handleEnter])

  return (
    <div className={styles['loading-overlay']} ref={overlayRef}>
      <div className={styles['loading-grain']} aria-hidden="true" />
      <div className={styles['loading-scanlines']} aria-hidden="true" />
      <div className={styles['loading-vignette']} aria-hidden="true" />

      <div className={styles['crt-osd-top']} aria-hidden="true">
        <span className={styles['osd-rec']}>
          <i className={styles['osd-dot']} />
          {isReady ? 'STANDBY · TV OFF' : 'STANDBY · LOADING'}
        </span>
        <span className={styles['osd-ch']}>HUY-TV · 1986</span>
      </div>

      <div className={styles['bottom-hud']} ref={uiRef}>
        {!isReady ? (
          <div className={styles['ember-loader']}>
            <div className={styles['ember-track']}>
              <div
                className={styles['ember-fill']}
                style={{ transform: `scaleX(${percent / 100})` }}
              />
            </div>
            <span className={styles['ember-pct']}>{String(percent).padStart(2, '0')}%</span>
          </div>
        ) : (
          <div className={styles['enter-wrap']}>
            <button
              type="button"
              className={styles['enter-btn']}
              onClick={handleEnter}
            >
              ▶ TURN ON THE TV
            </button>
            <span className={styles['enter-hint']}>CLICK OR PRESS ENTER</span>
          </div>
        )}
      </div>
    </div>
  )
}
