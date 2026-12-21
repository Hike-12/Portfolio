"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { useTheme } from './ThemeContext';
import EmailCopyButton from './EmailCopyButton';

import { sectionReveal } from './sectionReveal';

const focusAreas = [
  {
    title: 'Full-Stack Development',
    description: 'Building web apps from interface to backend.'
  },
  {
    title: 'Interactive 3D & VR',
    description: 'Immersive experiences with Three.js and WebVR.'
  },
  {
    title: 'AI Integration',
    description: 'Adding AI-powered features to web apps.'
  }
];

const AboutSection = ({ sectionRef }) => {
  const { darkMode, currentTheme } = useTheme();
  const mutedLabelOpacity = darkMode ? 'opacity-60' : 'opacity-80';

  return (
    <section
      id="about"
      ref={sectionRef}
      className="scroll-mt-20 pt-20 pb-14 sm:pt-24 sm:pb-16"
      aria-label="About me"
    >
      <div className="max-w-6xl mx-auto px-6 md:px-10 w-full">
        <motion.div
          {...sectionReveal}
        >
          <h2
            className="text-3xl sm:text-4xl font-bold mb-10 sm:mb-16"
          >
            {"About "}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.accent})`
              }}
            >
              Me
            </span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-12">
            <div className="space-y-4">
              <p className="text-base sm:text-lg leading-relaxed">Hey! I am Aliqyaan Mahimwala, a 21-year-old Computer Engineering student at Fr. CRCE in Bandra, Mumbai. I am a full-stack web developer who enjoys building clean, smooth, and user-friendly web apps that people actually like using.</p>

              <p className="text-base sm:text-lg leading-relaxed">I work with modern tools and frameworks, with Django being my go-to choice on the backend. From writing solid backend logic to polishing the UI or chasing down a tricky bug, I genuinely enjoy improving things step by step and learning along the way.</p>

              <p className="text-base sm:text-lg leading-relaxed">I am always building, always learning, and focused on keeping things simple, functional, and thoughtfully crafted.</p>

              <p className="text-base sm:text-lg leading-relaxed font-medium mt-2">I love building micro-interactions. There are 5 hidden Easter eggs across this portfolio. See if you can find them all!</p>
              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-current/10 pt-6 sm:mt-8 sm:grid-cols-2 sm:gap-6">
                <div>
                  <h3 className={`mb-2 text-xs font-semibold uppercase tracking-widest ${mutedLabelOpacity}`}>
                    Education
                  </h3>
                  <p>B.E. Computer Engineering</p>
                  <p>CGPA: 9.6</p>
                </div>

                <div>
                  <h3 className={`mb-2 text-xs font-semibold uppercase tracking-widest ${mutedLabelOpacity}`}>
                    Contact
                  </h3>
                  <EmailCopyButton currentTheme={currentTheme} color={currentTheme.accent} justify="start" className="mt-1" />
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xl font-semibold tracking-tight sm:text-2xl">
                Areas of Focus
              </h3>
              <ol role="list" className="pr-1">
                {focusAreas.map((item, index) => (
                  <li
                    key={item.title}
                    className="group flex items-baseline gap-4 border-b border-current/10 py-5 motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:translate-x-1"
                  >
                    <span aria-hidden="true" className={`text-xs tabular-nums tracking-widest ${mutedLabelOpacity}`} style={{ color: currentTheme.primary }}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h4 className="font-semibold opacity-90 transition-opacity group-hover:opacity-100">{item.title}</h4>
                      <p className={`mt-1 text-sm leading-relaxed transition-opacity group-hover:opacity-100 ${darkMode ? 'opacity-70' : 'opacity-85'}`}>{item.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;
