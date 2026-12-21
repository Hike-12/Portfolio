"use client";
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Telescope, X, Lock, Check, RotateCcw } from 'lucide-react';
import { useEasterEggs } from './EasterEggContext';
import { useTheme } from './ThemeContext';

const SECRETS = [
  { id: 'console_scout', title: 'Console Scout', lockedHint: 'Inspect element like a developer (F12)' },
  { id: 'black_hole', title: 'White Hole', lockedHint: 'Patience bends space-time (Hold click > 0.5s). Hold Shift to invert gravity.' },
  { id: 'supernova', title: 'Supernova', lockedHint: 'Double the click, double the light (Theme toggle)' },
  { id: 'copy_email', title: 'Stardust Exchange', lockedHint: 'Reach out and copy (Email)' },
  { id: 'shooting_star', title: 'Meteor Shower', lockedHint: 'Tap the cosmos (Click in space)' },
];

const EasterEggWidget = () => {
  const { unlockedEggs, justUnlocked, isMounted } = useEasterEggs();
  const { darkMode, currentTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [revealedHints, setRevealedHints] = useState({});

  if (!isMounted) return null;

  const hasAllSecrets = unlockedEggs.length === SECRETS.length;

  const revealHint = (id) => {
    setRevealedHints(prev => ({ ...prev, [id]: true }));
  };

  return createPortal(
    <>
      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2">
        <motion.button
          onClick={() => setIsOpen(true)}
          initial={{ opacity: 0, y: 20 }}
          animate={{ 
            opacity: 1, 
            y: 0,
            scale: justUnlocked ? [1, 1.1, 1] : 1
          }}
          transition={{ duration: 0.4 }}
          className="flex items-center space-x-2 px-3 py-1.5 rounded-full cursor-pointer backdrop-blur-md border shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2"
          style={{
            backgroundColor: `${currentTheme.cardBg}CC`,
            borderColor: justUnlocked ? currentTheme.primary : currentTheme.cardBorder,
            color: currentTheme.foreground,
            boxShadow: justUnlocked ? `0 0 15px ${currentTheme.primary}40` : `0 4px 6px rgba(0,0,0,0.1)`,
            '--tw-ring-color': currentTheme.primary
          }}
        >
          <Telescope size={14} color={justUnlocked ? currentTheme.primary : currentTheme.foreground} />
          <span className="text-xs font-medium" style={{ color: justUnlocked ? currentTheme.primary : currentTheme.foreground }}>
            {unlockedEggs.length}/5 Secrets
          </span>
        </motion.button>
        {!prefersReducedMotion && unlockedEggs.includes('shooting_star') && (
          <button
            type="button"
            onClick={() => window.triggerMassiveMeteorShower?.({ finale: hasAllSecrets })}
            aria-label="Replay meteor shower"
            title="Replay meteor shower"
            className="flex size-11 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2"
            style={{
              backgroundColor: `${currentTheme.cardBg}CC`,
              borderColor: currentTheme.cardBorder,
              color: currentTheme.primary,
              '--tw-ring-color': currentTheme.primary,
            }}
          >
            <RotateCcw size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className={`relative z-10 max-h-full w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border p-5 shadow-2xl backdrop-blur-xl sm:p-6 ${darkMode ? 'border-white/10 bg-[#0A0A0A]/90' : 'border-black/10 bg-[#F1EFEC]/95'}`}
              style={{ color: currentTheme.foreground }}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div 
                  className={hasAllSecrets ? "cursor-pointer hover:opacity-80 transition-opacity" : ""}
                  onClick={() => {
                    if (hasAllSecrets && typeof window !== 'undefined' && window.triggerMassiveMeteorShower) {
                      window.triggerMassiveMeteorShower();
                    }
                  }}
                  title={hasAllSecrets ? "Click to replay meteor shower" : ""}
                >
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <Telescope size={20} color={currentTheme.primary} aria-hidden="true" />
                    Secrets Discovered
                  </h3>
                  <p className="mt-1 text-xs tabular-nums opacity-65">{unlockedEggs.length} / {SECRETS.length}</p>
                  {hasAllSecrets ? (
                    <p className="text-sm font-semibold mt-1" style={{ color: currentTheme.primary }}>
                      Universe Unlocked (Click here to replay the cosmic finale)
                    </p>
                  ) : (
                    <p className="text-sm opacity-70 mt-1">
                      Find all 5 hidden interactions to unlock a cosmic finale (replayable anytime)
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close secrets"
                  className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-75 transition-opacity hover:opacity-100"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              <ul role="list">
                {SECRETS.map((secret) => {
                  const isUnlocked = unlockedEggs.includes(secret.id);
                  const isRevealed = revealedHints[secret.id];
                  const Row = isUnlocked ? 'div' : 'button';

                  return (
                    <li
                      key={secret.id}
                      className={`border-b last:border-b-0 ${darkMode ? 'border-white/10' : 'border-black/10'}`}
                    >
                      <Row
                        {...(!isUnlocked && { type: 'button', onClick: () => revealHint(secret.id), 'aria-expanded': Boolean(isRevealed) })}
                        className={`flex w-full items-start gap-3 py-3 text-left ${isUnlocked ? '' : 'group cursor-pointer'}`}
                      >
                        {isUnlocked ? (
                          <Check size={17} className="mt-0.5 shrink-0" color={currentTheme.primary} aria-hidden="true" />
                        ) : (
                          <Lock size={16} className="mt-0.5 shrink-0 opacity-60" aria-hidden="true" />
                        )}
                        <span className="min-w-0">
                          <span className={`block text-sm font-semibold ${isUnlocked ? '' : 'opacity-80 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'}`}>
                            {isUnlocked ? secret.title : 'Locked Secret'}
                          </span>
                          <span className="mt-1 block text-xs leading-relaxed opacity-75">
                            {isUnlocked || isRevealed ? <>&quot;{secret.lockedHint}&quot;</> : 'Click to reveal hint'}
                          </span>
                        </span>
                      </Row>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>,
    document.body
  );
};

export default EasterEggWidget;
