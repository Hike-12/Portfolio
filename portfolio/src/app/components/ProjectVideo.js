import { useEffect, useRef } from 'react';

export default function ProjectVideo({ src }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (navigator.connection?.saveData || !window.IntersectionObserver) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let inView = false;

    function syncPlayback() {
      if (!inView || document.hidden || reducedMotion.matches) {
        video.pause();
        return;
      }

      // Keep the screenshot visible until the first frame actually plays.
      if (!video.src) video.src = src;
      video.play().catch(() => {});
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });

    observer.observe(video);
    document.addEventListener('visibilitychange', syncPlayback);
    reducedMotion.addEventListener('change', syncPlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      reducedMotion.removeEventListener('change', syncPlayback);
      video.pause();
    };
  }, [src]);

  return (
    <video
      ref={videoRef}
      aria-hidden="true"
      muted
      playsInline
      loop
      preload="none"
      disablePictureInPicture
      className="pointer-events-none absolute inset-0 size-full object-cover opacity-0 motion-safe:transition-opacity motion-safe:duration-200 motion-reduce:hidden"
      onPlaying={event => { event.currentTarget.style.opacity = '1'; }}
      onError={event => { event.currentTarget.style.opacity = '0'; }}
    />
  );
}
