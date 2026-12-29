"use client";
import React, { useState, useRef } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import dynamic from 'next/dynamic';
import {
  useTheme,
  IntroAnimation,
  ThreeBackground,
  Navbar,
  HeroSection,
  AboutSection,
  SkillsSection,
  ProjectsSection,
  ExperienceSection,
  ContactSection,
  Footer,
  EasterEggProvider,
  EasterEggWidget,
  useEasterEggs,
  useSound
} from './components';

const ImageModal = dynamic(() => import('./components/ImageModal'));
const PdfModal = dynamic(() => import('./components/PdfModal'));

const PortfolioContent = () => {
  const { darkMode, currentTheme, isMounted } = useTheme();
  const { unlockEgg } = useEasterEggs();
  const { play } = useSound();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalImage, setModalImage] = useState(null);
  const [modalVideo, setModalVideo] = useState(null);
  const [showPdfModal, setShowPdfModal] = useState(false);

  // Section refs for scroll tracking
  const homeRef = useRef(null);
  const aboutRef = useRef(null);
  const skillsRef = useRef(null);
  const projectsRef = useRef(null);
  const experienceRef = useRef(null);
  const contactRef = useRef(null);

  const handleImageClick = (imageSrc, videoSrc = null) => {
    setModalImage(imageSrc);
    setModalVideo(videoSrc);
    setModalOpen(true);
  };

  React.useEffect(() => {
    if (!isMounted) return;
    
    // Ensure we only print this once
    if (window.__consoleEasterEggPrinted) return;
    window.__consoleEasterEggPrinted = true;

    const asciiArt = `
    ___    __    ____   ____ __  __ ___     ___    _   __
   /   |  / /   /  _/  / __ \\\\ \\/ //   |   /   |  / | / /
  / /| | / /    / /   / / / / \\  // /| |  / /| | /  |/ / 
 / ___ |/ /____/ /   / /_/ /  / // ___ | / ___ |/ /|  /  
/_/  |_/_____/___|   \\___\\_\\ /_//_/  |_|/_/  |_/_/ |_/   
    `;

    console.log(
      `%c${asciiArt}`,
      'color: #789DBC; font-weight: bold; font-family: monospace;'
    );
    
    console.log(
      `%cHi there! I see you're inspecting the code.\n\nI'm Aliqyaan, a Full Stack Developer who loves building clean, interactive web experiences.\n\nType %cclaimAchievement()%c to unlock the Console Scout secret!`,
      'color: #D4C9BE; font-size: 14px; font-family: sans-serif; line-height: 1.5;',
      'color: #789DBC; font-size: 14px; font-weight: bold; background: #123458; padding: 2px 6px; border-radius: 4px;',
      'color: #D4C9BE; font-size: 14px; font-family: sans-serif; line-height: 1.5;'
    );
    
    console.log(
      '%c GitHub %c https://github.com/Hike-12',
      'background: #123458; color: #F1EFEC; padding: 3px 6px; border-radius: 4px; font-weight: bold; font-size: 12px; border: 1px solid #789DBC;',
      'color: #789DBC; font-size: 13px; margin-left: 6px; text-decoration: underline;'
    );
    
    // Attach a global function to the window so they actually have to use the console!
    window.claimAchievement = () => {
      unlockEgg('console_scout');
      return "Achievement Unlocked: Console Scout!";
    };
  }, [isMounted, unlockEgg]);

  return (
    <>
      <IntroAnimation />

      <div className="relative min-h-screen" style={{ backgroundColor: currentTheme.background, color: currentTheme.foreground }}>
        <ThreeBackground />

        <Navbar onShowPdfModal={setShowPdfModal} />

        <main id="main-content" className="relative z-10" tabIndex={-1} aria-label="Portfolio content">
          <HeroSection
            sectionRef={homeRef}
            onImageClick={handleImageClick}
          />

          <AboutSection sectionRef={aboutRef} />

          <SkillsSection sectionRef={skillsRef} />

          <ProjectsSection
            sectionRef={projectsRef}
            onImageClick={handleImageClick}
          />

          <ExperienceSection
            sectionRef={experienceRef}
            onImageClick={handleImageClick}
          />

          <ContactSection sectionRef={contactRef} />

          <Footer />
        </main>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={darkMode ? "dark" : "light"}
        style={{
          fontSize: '14px'
        }}
      />

      <ImageModal
        isOpen={modalOpen}
        imageSrc={modalImage}
        videoSrc={modalVideo}
        onClose={() => {
          play('close');
          setModalOpen(false);
        }}
      />

      <PdfModal
        isOpen={showPdfModal}
        onClose={() => {
          play('close');
          setShowPdfModal(false);
        }}
      />

      <EasterEggWidget />
    </>
  );
};

const Index = () => {
  return (
    <>
      <noscript>
        <style>{`
          header[style*="transform:translateY(-100px)"], #contact form {
            display: none;
          }
          /* Reveal the prerendered content that normally animates into view. */
          #main-content :is([style="opacity:0"], [style^="opacity:0;"], [style*=";opacity:0;"], [style$=";opacity:0"]) {
            opacity: 1 !important;
          }
          #main-content [style*="transform:translateY("] {
            transform: none !important;
          }
        `}</style>
        <nav aria-label="Main navigation" className="max-w-6xl mx-auto px-6 md:px-10 w-full py-4 flex flex-wrap gap-4">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
      </noscript>

      <EasterEggProvider>
        <PortfolioContent />
      </EasterEggProvider>
    </>
  );
};

export default Index;
