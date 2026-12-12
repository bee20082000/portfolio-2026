import { useRef, useEffect, useState, memo } from 'react';

const ModalVideo = memo(function ModalVideo({ src, poster, style, className }) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  // 1. Defer video src mounting until container approaches viewport
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const loadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );

    loadObserver.observe(container);
    return () => loadObserver.disconnect();
  }, []);

  // 2. Play when visible, pause when scrolled away
  useEffect(() => {
    if (!shouldLoad) return;
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video) return;

    const playObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.05, rootMargin: '120px 0px' }
    );

    playObserver.observe(container);
    return () => {
      playObserver.disconnect();
      video.pause();
    };
  }, [shouldLoad]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: style?.height === '100%' ? undefined : '160px',
        backgroundColor: 'var(--bg2, #F5F5F7)',
        ...style,
      }}
      className={className}
    >
      {shouldLoad && (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          loop
          muted
          playsInline
          preload="metadata"
          style={{
            width: '100%',
            height: style?.height === '100%' ? '100%' : 'auto',
            objectFit: style?.objectFit || 'cover',
            display: 'block',
          }}
        />
      )}
    </div>
  );
});

export default ModalVideo;
