import { useRef, useState } from 'react';

export default function ProjectVideo({ src }) {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  async function playPreview() {
    const video = videoRef.current;
    if (!video || navigator.connection?.saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    video.src = src;
    setPlaying(true);
    try {
      await video.play();
    } catch {
      setPlaying(false);
    }
  }

  function stopPreview() {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
    setPlaying(false);
  }

  return (
    <video
      ref={videoRef}
      onMouseEnter={playPreview}
      onMouseLeave={stopPreview}
      onFocus={playPreview}
      onBlur={stopPreview}
      aria-hidden="true"
      muted
      playsInline
      loop
      preload="none"
      disablePictureInPicture
      className={`absolute inset-0 size-full object-cover transition-opacity duration-200 motion-reduce:hidden ${playing ? 'opacity-100' : 'opacity-0'}`}
      onError={stopPreview}
    />
  );
}
