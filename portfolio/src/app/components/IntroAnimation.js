"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from './ThemeContext';
import { introSignature } from './introSignature';

const introSessionKey = 'portfolio-intro-seen';
let introStarted = false;

const IntroAnimation = () => {
  const { darkMode } = useTheme();
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let timer;
    const frame = requestAnimationFrame(() => {
      if (introStarted) return;

      try {
        if (sessionStorage.getItem(introSessionKey)) return;
        sessionStorage.setItem(introSessionKey, '1');
      } catch {
        // The in-memory flag also covers navigation when storage is blocked.
      }
      introStarted = true;
      setShowIntro(true);
      timer = setTimeout(() => setShowIntro(false), 3250);
    });

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);

  // Skip on click, Enter, Space, or Escape
  useEffect(() => {
    if (!showIntro) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        setShowIntro(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showIntro]);

  return (
    <AnimatePresence>
      {showIntro && (
        <motion.div
          key="intro"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
          style={{ background: darkMode ? "#030303" : "#F1EFEC" }}
          onClick={() => setShowIntro(false)}
          role="status"
          aria-label="Loading portfolio. Click or press Enter to skip."
        >
          <style>{`
            @keyframes write-intro-signature {
              to { stroke-dashoffset: 0; }
            }
          `}</style>
          <svg
            width="70vw"
            viewBox={introSignature.viewBox}
            fill="none"
            aria-hidden="true"
            className="h-auto max-w-[440px]"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              {introSignature.letters.map(({ x, outline }) => (
                <clipPath key={x} id={`intro-letter-${x}`}>
                  <path d={outline} />
                </clipPath>
              ))}
            </defs>
            <g stroke={darkMode ? "#D8CFC4" : "#123458"} strokeWidth="156" strokeLinecap="round" strokeLinejoin="round">
              {introSignature.letters.map(({ x, strokes }, letterIndex) => (
                <g key={x} transform={`translate(${x} 0) scale(1 -1)`} clipPath={`url(#intro-letter-${x})`}>
                  {strokes.map((stroke, strokeIndex) => (
                    <path
                      key={stroke}
                      d={stroke}
                      pathLength="1"
                      strokeDasharray="1 1"
                      strokeDashoffset="1"
                      style={{
                        animation: `write-intro-signature 340ms ease-in-out ${120 + letterIndex * 310 + strokeIndex * 65}ms forwards`,
                      }}
                    />
                  ))}
                </g>
              ))}
            </g>
          </svg>
          <div
            className="mt-10 px-4 text-center text-xs tracking-widest sm:text-sm"
            style={{ color: darkMode ? 'rgba(255, 255, 255, 0.47)' : 'rgba(18, 52, 88, 0.75)' }}
          >
            Click anywhere or press <span className="font-medium">Enter</span> to skip
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IntroAnimation;
