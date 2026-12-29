"use client";
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { useTheme } from './ThemeContext';
import { useSound } from './SoundContext';
import { useEasterEggs } from './EasterEggContext';
import { introSignature } from './introSignature';

const navItems = ['home', 'about', 'skills', 'projects', 'experience', 'contact'];

const navVariants = {
  hidden: { y: -100, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 20,
      delay: 0.2
    }
  }
};

const Navbar = ({ onShowPdfModal }) => {
  const { darkMode, currentTheme, toggleTheme, isMounted } = useTheme();
  const { soundEnabled, toggleSound, play } = useSound();
  const { unlockEgg } = useEasterEggs();
  const [activeSection, setActiveSection] = useState('home');
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);
  
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef(null);

  const handleThemeToggle = (e) => {
    play(darkMode ? 'toggleUp' : 'toggleDown');
    clickCountRef.current += 1;
    
    if (clickCountRef.current === 2) {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      clickCountRef.current = 0;
      toggleTheme('center-out');
      unlockEgg('supernova');
      if (e && e.currentTarget) e.currentTarget.blur();
      return;
    }

    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
      toggleTheme('horizontal');
      if (e && e.currentTarget) e.currentTarget.blur();
    }, 250); 
  };

  useEffect(() => {
    if (!isMounted) return;

    const sections = navItems.map(id => document.getElementById(id)).filter(Boolean).reverse();
    const experienceHeading = document.querySelector('#experience h2');
    let frame = null;

    const updateActiveSection = () => {
      if (frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        setIsScrolled(window.scrollY > 24);
        const readingLine = (headerRef.current?.offsetHeight ?? 80) + 16;
        const section = sections.find(item =>
          item.getBoundingClientRect().top <= readingLine ||
          (item.id === 'experience' && experienceHeading &&
            experienceHeading.getBoundingClientRect().top <= window.innerHeight / 3)
        );
        setActiveSection(section?.id ?? 'home');
      });
    };

    updateActiveSection();
    window.addEventListener('scroll', updateActiveSection, { passive: true });
    window.addEventListener('resize', updateActiveSection);

    return () => {
      window.removeEventListener('scroll', updateActiveSection);
      window.removeEventListener('resize', updateActiveSection);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [isMounted]);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      setMenuOpen(false);

      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - 20;

      const startPosition = window.pageYOffset;
      const distance = offsetPosition - startPosition;
      let startTime = null;
      const duration = 1000; // 1 second for a slightly slower, premium glide

      function animation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        
        // easeInOutQuart for an ultra-smooth cinematic stop
        const progress = timeElapsed / duration;
        const ease = progress < 0.5 
          ? 8 * progress * progress * progress * progress 
          : 1 - Math.pow(-2 * progress + 2, 4) / 2;

        window.scrollTo(0, startPosition + (distance * ease));
        
        if (timeElapsed < duration) {
          requestAnimationFrame(animation);
        } else {
          window.scrollTo(0, offsetPosition);
        }
      }
      
      requestAnimationFrame(animation);
    }
  };

  return (
    <>
      <motion.header
        ref={headerRef}
        variants={navVariants}
        initial="hidden"
        animate="visible"
        className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,backdrop-filter] duration-200 ease-out motion-reduce:transition-none ${isScrolled ? `backdrop-blur-md ${darkMode ? 'bg-[#030303]/75' : 'bg-[#F1EFEC]/80'}` : 'bg-transparent'}`}
      >
      <div className="max-w-6xl mx-auto px-6 md:px-10 w-full py-3 sm:py-4">
        <div className="flex justify-between items-center">
          <motion.button
            type="button"
            aria-label="Home"
            whileHover={{ scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className="size-11 shrink-0 flex items-center justify-center rounded-md cursor-pointer"
            style={{ backgroundColor: currentTheme.primary, color: currentTheme.primaryText }}
            onClick={() => scrollToSection('home')}
          >
            <svg
              viewBox="-94 -750 532 770"
              className="h-6 w-5"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d={introSignature.letters[0].outline} transform="scale(1 -1)" />
            </svg>
          </motion.button>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden md:flex space-x-1 lg:space-x-8 items-center">
            {navItems.map((item) => (
              <motion.button
                key={item}
                onClick={() => scrollToSection(item)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="capitalize transition-all duration-300 hover:font-medium relative py-2 px-1 lg:px-2 min-h-[44px] flex items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 rounded-md"
                style={{
                  color: activeSection === item ? currentTheme.primary : currentTheme.foreground,
                  opacity: activeSection === item ? 1 : 0.8,
                  '--tw-ring-color': currentTheme.primary
                }}
                aria-label={`Navigate to ${item} section`}
                aria-current={activeSection === item ? 'true' : undefined}
              >
                {item}
                {activeSection === item && (
                  <motion.div
                    layoutId="desktopNavIndicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                    style={{ backgroundColor: currentTheme.primary }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
            <motion.button
              onClick={() => onShowPdfModal(true)}
              data-sound="open"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="capitalize transition-all duration-300 hover:font-medium relative py-2 px-1 lg:px-2 min-h-[44px] flex items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 rounded-md"
              style={{
                color: currentTheme.primary,
                opacity: 1,
                '--tw-ring-color': currentTheme.primary
              }}
              aria-label="View resume"
            >
              Resume
              <ArrowUpRight size={14} className="ml-1 opacity-60" aria-hidden="true" />
            </motion.button>
          </nav>

          {/* Mobile Navigation Toggle, Sound Toggle & Theme Toggle */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <motion.button
              type="button"
              onClick={toggleSound}
              data-sound="none"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 select-none"
              style={{ backgroundColor: currentTheme.cardBg, '--tw-ring-color': currentTheme.primary }}
              aria-label={soundEnabled ? "Mute UI sounds" : "Enable UI sounds"}
              aria-pressed={soundEnabled}
            >
              {soundEnabled ? (
                <Volume2 size={18} color={currentTheme.primary} className="relative z-10" />
              ) : (
                <VolumeX size={18} color={currentTheme.primary} className="relative z-10 opacity-60" />
              )}
            </motion.button>

            <motion.button
              onClick={handleThemeToggle}
              data-sound="none"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="relative w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 select-none"
              style={{ backgroundColor: currentTheme.cardBg, '--tw-ring-color': currentTheme.primary }}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? (
                <Sun size={20} color={currentTheme.primary} className="relative z-10" />
              ) : (
                <Moon size={20} color={currentTheme.primary} className="relative z-10" />
              )}
            </motion.button>

            <motion.button
              className="md:hidden w-11 h-11 rounded-full flex flex-col items-center justify-center cursor-pointer space-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              onClick={() => {
                play(menuOpen ? 'close' : 'open');
                setMenuOpen(!menuOpen);
              }}
              data-sound="none"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              style={{ backgroundColor: currentTheme.cardBg, '--tw-ring-color': currentTheme.primary }}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              <motion.div
                animate={{ rotate: menuOpen ? 45 : 0, y: menuOpen ? 6 : 0 }}
                className="w-5 h-0.5 rounded-full"
                style={{ backgroundColor: currentTheme.primary }}
              />
              <motion.div
                animate={{ opacity: menuOpen ? 0 : 1 }}
                className="w-5 h-0.5 rounded-full"
                style={{ backgroundColor: currentTheme.primary }}
              />
              <motion.div
                animate={{ rotate: menuOpen ? -45 : 0, y: menuOpen ? -6 : 0 }}
                className="w-5 h-0.5 rounded-full"
                style={{ backgroundColor: currentTheme.primary }}
              />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden"
            style={{ backgroundColor: currentTheme.cardBg }}
            role="navigation"
            aria-label="Mobile navigation"
          >
            <div className="px-4 py-4 flex flex-col space-y-2">
              {navItems.map((item) => (
                <motion.button
                  key={item}
                  onClick={() => scrollToSection(item)}
                  whileHover={{ scale: 1.02, x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="capitalize text-left py-3 px-2 min-h-[44px] cursor-pointer transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2"
                  style={{
                    color: activeSection === item ? currentTheme.primary : currentTheme.foreground,
                    '--tw-ring-color': currentTheme.primary
                  }}
                  aria-label={`Navigate to ${item} section`}
                  aria-current={activeSection === item ? 'true' : undefined}
                >
                  {item}
                </motion.button>
              ))}
              <motion.button
                onClick={() => { onShowPdfModal(true); setMenuOpen(false); }}
                data-sound="open"
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="flex items-center capitalize text-left py-3 px-2 min-h-[44px] cursor-pointer transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2"
                style={{ color: currentTheme.primary, '--tw-ring-color': currentTheme.primary }}
                aria-label="View resume"
              >
                Resume
                <ArrowUpRight size={14} className="ml-1 opacity-60" aria-hidden="true" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
    </>
  );
};

export default Navbar;
