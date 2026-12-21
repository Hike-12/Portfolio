"use client";
import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Mail, Instagram, Github, Linkedin } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { introSignature } from './introSignature';

const Footer = () => {
  const { darkMode, currentTheme } = useTheme();
  const [writeSignature, setWriteSignature] = useState(false);
  const [signatureCycle, setSignatureCycle] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!writeSignature || prefersReducedMotion) return;

    const timer = setInterval(() => setSignatureCycle(cycle => cycle + 1), 3200);
    return () => clearInterval(timer);
  }, [writeSignature, prefersReducedMotion]);

  return (
    <footer
      className={`py-8 sm:py-10 border-t ${darkMode ? 'border-white/10' : 'border-black/10'}`}
    >
      <div className="max-w-6xl mx-auto px-6 md:px-10 w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="mb-2 flex flex-wrap items-center gap-3 md:mb-0">
          <motion.svg
            role="img"
            aria-label="Aliqyaan"
            viewBox={introSignature.viewBox}
            className="h-auto w-28 shrink-0 sm:w-36"
            fill="none"
            onViewportEnter={() => setWriteSignature(true)}
            onViewportLeave={() => setWriteSignature(false)}
          >
            <style>{`@keyframes write-footer-signature { to { stroke-dashoffset: 0; } }`}</style>
            <defs>
              {introSignature.letters.map(({ x, outline }) => (
                <clipPath key={x} id={`footer-letter-${x}`}>
                  <path d={outline} />
                </clipPath>
              ))}
            </defs>
            <g key={signatureCycle} stroke={currentTheme.primary} strokeWidth="156" strokeLinecap="round" strokeLinejoin="round">
              {introSignature.letters.map(({ x, strokes }, index) => (
                <g key={x} transform={`translate(${x} 0) scale(1 -1)`} clipPath={`url(#footer-letter-${x})`}>
                  {strokes.map((stroke, strokeIndex) => (
                    <path
                      key={stroke}
                      d={stroke}
                      pathLength="1"
                      strokeDasharray="1 1"
                      strokeDashoffset="1"
                      className={`motion-reduce:[stroke-dashoffset:0] ${writeSignature ? 'motion-safe:animate-[write-footer-signature_340ms_ease-in-out_forwards]' : ''}`}
                      style={{ animationDelay: `${index * 170 + strokeIndex * 55}ms` }}
                    />
                  ))}
                </g>
              ))}
            </g>
          </motion.svg>
          <span aria-hidden="true" className="hidden sm:inline-block text-xs opacity-60">|</span>
          <span className="whitespace-nowrap text-xs sm:text-sm opacity-70">
            &copy; {new Date().getFullYear()} All rights reserved.
          </span>
        </div>
        <div className="flex gap-3">
          <motion.a
            href="mailto:aliqyaan12@gmail.com"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="rounded-full p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-opacity-80 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            style={{ backgroundColor: `${currentTheme.primary}15`, color: currentTheme.primary, '--tw-ring-color': currentTheme.primary }}
            aria-label="Send email to Aliqyaan"
          >
            <Mail size={20} aria-hidden="true" />
          </motion.a>
          <motion.a
            href="https://instagram.com/aliqyaan_12"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="rounded-full p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-opacity-80 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            style={{ backgroundColor: `${currentTheme.primary}15`, color: currentTheme.primary, '--tw-ring-color': currentTheme.primary }}
            aria-label="Visit Aliqyaan on Instagram"
          >
            <Instagram size={20} aria-hidden="true" />
          </motion.a>
          <motion.a
            href="https://github.com/Hike-12"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="rounded-full p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-opacity-80 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            style={{ backgroundColor: `${currentTheme.primary}15`, color: currentTheme.primary, '--tw-ring-color': currentTheme.primary }}
            aria-label="Visit Aliqyaan on GitHub"
          >
            <Github size={20} aria-hidden="true" />
          </motion.a>
          <motion.a
            href="https://www.linkedin.com/in/aliqyaan-mahimwala/"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="rounded-full p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-opacity-80 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            style={{ backgroundColor: `${currentTheme.primary}15`, color: currentTheme.primary, '--tw-ring-color': currentTheme.primary }}
            aria-label="Visit Aliqyaan on LinkedIn"
          >
            <Linkedin size={20} aria-hidden="true" />
          </motion.a>
        </div>
      </div>

      {/* Quote at the very bottom */}
      <div className="max-w-6xl mx-auto px-6 md:px-10 w-full mt-12 sm:mt-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          viewport={{ once: true }}
          className="relative inline-block px-4"
        >
          <p 
            className="text-xs sm:text-sm tracking-[0.2em] font-medium italic mb-2"
            style={{ color: currentTheme.primary, opacity: 0.5 }}
          >
            &ldquo;Do it scared, do it tired, do it broke, do it unsure, but do it anyways.&rdquo;
          </p>
          <div 
            className="h-px w-12 mx-auto"
            style={{ backgroundColor: currentTheme.primary, opacity: 0.3 }}
          />
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
