import { useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';

export default function ImageLightbox({ images, activeIndex, onChangeIndex, onClose }) {
  const backdropRef = useRef(null);
  const imgRef = useRef(null);
  const isOpen = activeIndex !== null && images.length > 0;

  const handleClose = useCallback(() => {
    if (!backdropRef.current) {
      onClose();
      return;
    }
    const tl = gsap.timeline({
      onComplete: () => {
        window.__portfolioLightboxOpen = false;
        onClose();
      },
    });
    if (imgRef.current) {
      tl.to(imgRef.current, { scale: 0.94, opacity: 0, duration: 0.2, ease: 'power2.in' }, 0);
    }
    tl.to(backdropRef.current, { opacity: 0, duration: 0.22, ease: 'power2.out' }, 0.03);
  }, [onClose]);

  const goPrev = useCallback(() => {
    if (images.length <= 1) return;
    onChangeIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length, onChangeIndex]);

  const goNext = useCallback(() => {
    if (images.length <= 1) return;
    onChangeIndex((prev) => (prev + 1) % images.length);
  }, [images.length, onChangeIndex]);

  useEffect(() => {
    if (!isOpen) return;
    window.__portfolioLightboxOpen = true;

    if (backdropRef.current) {
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: 'power2.out' });
    }
    if (imgRef.current) {
      gsap.fromTo(
        imgRef.current,
        { scale: 0.92, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.32, ease: 'power3.out' }
      );
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.__portfolioLightboxOpen = false;
    };
  }, [isOpen, handleClose, goPrev, goNext]);

  // Subtle entrance pop when switching between images
  useEffect(() => {
    if (!isOpen || !imgRef.current) return;
    gsap.fromTo(
      imgRef.current,
      { scale: 0.97, opacity: 0.4 },
      { scale: 1, opacity: 1, duration: 0.24, ease: 'power2.out' }
    );
  }, [activeIndex, isOpen]);

  if (!isOpen) return null;

  const current = images[activeIndex];

  return createPortal(
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label={current.alt || 'Image preview'}
      data-lenis-prevent
      onClick={handleClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000000,
        background: 'rgba(10, 10, 12, 0.88)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px',
        boxSizing: 'border-box',
      }}
    >
      {/* Top counter + close button */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'fixed',
          top: '20px',
          left: '24px',
          right: '24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        <span
          style={{
            color: 'rgba(255,255,255,0.85)',
            fontSize: '0.85rem',
            padding: '6px 12px',
            borderRadius: '99px',
            background: 'rgba(255,255,255,0.1)',
            fontVariantNumeric: 'tabular-nums',
            pointerEvents: 'auto',
          }}
        >
          {activeIndex + 1} / {images.length}
        </span>

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close lightbox"
          style={{
            pointerEvents: 'auto',
            border: '1px solid rgba(255,255,255,0.2)',
            background: 'rgba(255,255,255,0.12)',
            color: '#FFFFFF',
            borderRadius: '99px',
            padding: '8px 16px',
            fontSize: '0.85rem',
            cursor: 'pointer',
          }}
        >
          Close ✕
        </button>
      </div>

      {/* Previous arrow */}
      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goPrev();
          }}
          aria-label="Previous image"
          style={{
            position: 'fixed',
            left: '20px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.22)',
            background: 'rgba(255,255,255,0.12)',
            color: '#FFFFFF',
            fontSize: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 2,
          }}
        >
          ←
        </button>
      )}

      {/* Main Zoomed Image */}
      <img
        ref={imgRef}
        src={current.src}
        alt={current.alt || 'Zoomed project media'}
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '90vw',
          maxHeight: '86vh',
          width: 'auto',
          height: 'auto',
          objectFit: 'contain',
          borderRadius: '8px',
          boxShadow: '0 24px 80px rgba(0, 0, 0, 0.5)',
          userSelect: 'none',
        }}
      />

      {/* Next arrow */}
      {images.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goNext();
          }}
          aria-label="Next image"
          style={{
            position: 'fixed',
            right: '20px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.22)',
            background: 'rgba(255,255,255,0.12)',
            color: '#FFFFFF',
            fontSize: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 2,
          }}
        >
          →
        </button>
      )}
    </div>,
    document.body
  );
}
