"use client";
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { playSound as playWebAudio } from '../../lib/sounds';

const STORAGE_KEY = 'aliqyaan_sound_enabled';
const INTERACTIVE_SELECTOR =
  'button, a, [role="button"], summary, label[for], input[type="submit"], input[type="checkbox"], input[type="radio"]';

const SoundContext = createContext(null);

export const useSound = () => {
  const context = useContext(SoundContext);
  if (!context) {
    return {
      soundEnabled: false,
      toggleSound: () => {},
      play: () => {},
    };
  }
  return context;
};

export const SoundProvider = ({ children }) => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const enabledRef = useRef(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'false') {
        setSoundEnabled(false);
        enabledRef.current = false;
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    enabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const play = useCallback((kind = 'tap') => {
    if (!enabledRef.current) return;
    playWebAudio(kind);
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      enabledRef.current = next;
      try {
        localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage access errors
      }
      if (next) {
        playWebAudio('toggleUp');
      }
      return next;
    });
  }, []);

  // Global delegated subtle click sounds across all interactive elements
  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!enabledRef.current) return;
      // Only react to primary mouse button, touch, or pen
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      const target = event.target instanceof Element
        ? event.target.closest(INTERACTIVE_SELECTOR)
        : null;
      if (!target) return;
      if (target.hasAttribute('disabled') || target.getAttribute('aria-disabled') === 'true') {
        return;
      }

      const customSound = target.getAttribute('data-sound');
      if (customSound === 'none') return;
      if (customSound) {
        playWebAudio(customSound);
        return;
      }

      if (target.closest('nav')) {
        playWebAudio('nav');
        return;
      }

      playWebAudio('tap');
    };

    document.addEventListener('pointerdown', handlePointerDown, { passive: true, capture: true });
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, { capture: true });
    };
  }, []);

  return (
    <SoundContext.Provider value={{ soundEnabled, toggleSound, play }}>
      {children}
    </SoundContext.Provider>
  );
};

export default SoundContext;
