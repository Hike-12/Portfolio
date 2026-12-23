import { useEffect, useRef, useState } from 'react';

function canAutoplay() {
  if (typeof window === 'undefined') return false;
  if (navigator.connection?.saveData) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return true;
}

export default function ProjectVideo({ src, active = false }) {
  const videoRef = useRef(null);
  const srcAssignedRef = useRef(false);
  const activeRef = useRef(active);
  const stopTimerRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  // Lazily attach src once as the card approaches the viewport so the first hover starts smoothly
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src || srcAssignedRef.current || !canAutoplay()) return;

    const assignOnce = () => {
      if (srcAssignedRef.current || !videoRef.current) return;
      srcAssignedRef.current = true;
      videoRef.current.src = src;
      videoRef.current.preload = 'metadata';
    };

    if (typeof IntersectionObserver === 'undefined') {
      assignOnce();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          assignOnce();
          observer.disconnect();
        }
      },
      { rootMargin: '250px' }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    if (stopTimerRef.current) {
      clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }

    if (active) {
      if (!canAutoplay()) return;
      if (!srcAssignedRef.current) {
        srcAssignedRef.current = true;
        video.src = src;
        video.preload = 'auto';
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (activeRef.current) setReady(true);
          })
          .catch(() => {
            if (activeRef.current) setReady(false);
          });
      }
    } else {
      stopTimerRef.current = setTimeout(() => {
        stopTimerRef.current = null;
        if (!activeRef.current && videoRef.current) {
          videoRef.current.pause();
          videoRef.current.currentTime = 0;
          setReady(false);
        }
      }, 220);
    }

    return () => {
      if (stopTimerRef.current) {
        clearTimeout(stopTimerRef.current);
        stopTimerRef.current = null;
      }
    };
  }, [active, src]);

  function handlePlaying() {
    if (activeRef.current) setReady(true);
  }

  function handleError() {
    setReady(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
  }

  const visible = active && ready;

  return (
    <video
      ref={videoRef}
      onPlaying={handlePlaying}
      onError={handleError}
      aria-hidden="true"
      muted
      playsInline
      loop
      preload="none"
      disablePictureInPicture
      className={`pointer-events-none absolute inset-0 size-full object-cover object-top transition-opacity duration-200 ease-out will-change-[opacity] motion-reduce:hidden ${visible ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
