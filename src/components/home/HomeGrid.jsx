import { useRef, useEffect, useState, memo, lazy, Suspense } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger)
import styles from './HomeGrid.module.css'

import HomeBento from './HomeBento'

const AboutBento = lazy(() => import('../about/AboutBento'))

const HomeGrid = memo(function HomeGrid({ onSelect, loaded, introReady, activeTab, activeCase }) {
  const bentoRef = useRef(null)       // Home bento grid
  const bentoAboutRef = useRef(null)  // About bento grid
  const bentoParentRef = useRef(null) // Wrapping container
  const hasRevealedRef = useRef(false)
  const isInitialMount = useRef(true)
  const [aboutEverOpened, setAboutEverOpened] = useState(false)

  const prevTabRef = useRef(activeTab)
  const activeTabRef = useRef(activeTab)

  useEffect(() => {
    activeTabRef.current = activeTab
    if (activeTab === 'about') {
      setAboutEverOpened(true)
    }
  }, [activeTab])

  // 1. Initial Load Reveal Logic
  useGSAP(() => {
    if (!loaded) return
    const bentoHome = bentoRef.current
    if (!bentoHome) return

    const homeTiles = bentoHome.querySelectorAll('.tile')

    if (!hasRevealedRef.current) {
      hasRevealedRef.current = true

      gsap.set(bentoHome, {
        height: '100vh',
        overflow: 'visible',
        visibility: 'visible',
        pointerEvents: activeTab === 'home' ? 'auto' : 'none',
        opacity: activeTab === 'about' ? 0.18 : 1,
        scale: 1,
      })

      if (bentoAboutRef.current) {
        gsap.set(bentoAboutRef.current, {
          height: '100vh',
          overflow: 'visible',
          visibility: activeTab === 'about' ? 'visible' : 'hidden',
          pointerEvents: activeTab === 'about' ? 'auto' : 'none',
          opacity: activeTab === 'about' ? 1 : 0,
        })
      }

      gsap.set(homeTiles, { opacity: 1, scale: 1, y: 0, clearProps: 'transform,opacity' })
    }

    // Hardware-Accelerated Progress Bars Filling
    gsap.delayedCall(0.6, () => {
      homeTiles.forEach(el => {
        const fills = el.querySelectorAll('.tool-bar-fill')
        fills.forEach(fill => {
          const targetWidth = fill.getAttribute('data-fill-width')
          if (targetWidth) fill.style.width = targetWidth
        })
      })
    })
  }, { dependencies: [loaded], scope: bentoParentRef })

  // 2. Optimized Tab Transition Logic (GPU-composited opacity instead of expensive full-screen blur)
  useGSAP(() => {
    if (!loaded || isInitialMount.current) {
      isInitialMount.current = false
      return
    }
    const prevTab = prevTabRef.current
    if (prevTab === activeTab) return
    prevTabRef.current = activeTab

    const bentoHome = bentoRef.current
    const bentoAbout = bentoAboutRef.current
    if (!bentoHome) return

    const targets = [bentoHome, bentoAbout].filter(Boolean)
    gsap.killTweensOf(targets)

    const tl = gsap.timeline({
      onComplete: () => {
        if (typeof requestIdleCallback === 'function') {
          requestIdleCallback(() => ScrollTrigger.refresh(), { timeout: 500 })
        } else {
          setTimeout(() => ScrollTrigger.refresh(), 50)
        }
      }
    })

    if (activeTab === 'about') {
      if (bentoAbout) {
        gsap.set(bentoAbout, { visibility: 'visible', pointerEvents: 'auto', height: '100vh', overflow: 'visible', opacity: 1 })
      }
      tl.to(bentoHome, {
        opacity: 0.18,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: 'auto'
      }, 0)
      tl.set(bentoHome, { pointerEvents: 'none' })
    } else {
      tl.to(bentoHome, {
        opacity: 1,
        duration: 0.4,
        ease: 'power2.out',
        overwrite: 'auto'
      }, 0.15)
      if (bentoAbout) {
        tl.set(bentoAbout, {
          visibility: 'hidden',
          pointerEvents: 'none',
        }, 0.45)
      }
      tl.set(bentoHome, { pointerEvents: 'auto' })
    }
  }, { dependencies: [activeTab, loaded], scope: bentoParentRef })

  return (
    <div className="bento-parent-wrapper" ref={bentoParentRef} style={{ display: 'grid', gridTemplateColumns: '100%', width: '100%' }}>
      <HomeBento
        className={styles['bento-masonry']}
        id="bento"
        ref={bentoRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          maxWidth: '100%',
          zIndex: 5,
          display: 'block',
          margin: 0,
          padding: 0,
        }}
        activeTab={activeTab}
        activeCase={activeCase}
        onSelect={onSelect}
        loaded={loaded}
        introReady={introReady}
      />
      {aboutEverOpened && (
        <Suspense fallback={null}>
          <AboutBento
            id="bento-about"
            ref={bentoAboutRef}
            onSelect={onSelect}
            activeTab={activeTab}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              maxWidth: '100%',
              zIndex: 20,
              margin: 0,
              padding: 0,
            }}
          />
        </Suspense>
      )}
    </div>
  )
});

export default HomeGrid;
