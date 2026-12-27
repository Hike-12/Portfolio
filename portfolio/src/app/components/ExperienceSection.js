"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useTheme } from './ThemeContext';

import { sectionReveal } from './sectionReveal';

const experience = [
  {
    title: 'Software Development Engineer Intern',
    company: 'LearnLynk',
    date: 'Dec 2025 – May 2026',
    image: '/Learnlynk.png',
    bullets: [
      'Shipped 10+ production features across admin, lead, and student platforms used in live daily workflows.',
      'Resolved API and database bottlenecks by optimizing slow queries and refactoring core backend code.',
      'Built multi-tenant workflows with role-based permissions and audit logging to keep actions traceable.'
    ]
  },
  {
    title: 'Full-Stack Development Intern',
    company: 'Rayeva',
    date: 'Aug – Nov 2025',
    image: '/Rayeva.png',
    bullets: [
      'Built and shipped catalog, checkout, and onboarding end to end with React, Node.js, and PostgreSQL.',
      'Developed AI-powered onboarding tools that reduced overall setup time by roughly 30% for new users.',
      'Launched purchase-level impact reporting to track clear order outcomes across 100+ live purchases.'
    ]
  },
  {
    title: 'Frontend Development Intern',
    company: 'Trip Value',
    date: 'Jan – Mar 2025',
    image: '/Trip.jpg',
    bullets: [
      'Built responsive, interactive React interfaces designed to stay fast and smooth on every screen size.',
      'Integrated backend APIs and built reliable server-side logic powered directly by Node.js and Express.',
      'Debugged issues, tested core features, and tuned both frontend and backend code alongside the team.'
    ]
  }
];

const achievements = [
  {
    title: '1st Runner-Up · Google GenAI Hackathon',
    date: 'Nov 2025',
    description: 'Built an AI tool using Google\'s APIs to score content credibility and help curb misinformation, placing 1st Runner-Up with a practical approach to tackling fake news.',
    image: '/Genai.jpg'
  },
  {
    title: 'Domain Winner · SunHacks',
    date: 'Aug 2025',
    description: 'Built a generative AI platform creating personalized study plans and learning materials, complete with an adaptive AI viva simulator for realistic oral exam prep.',
    image: '/Sunhacks.png'
  },
  {
    title: '1st Place · AuraFlix Hackathon',
    date: 'Sep 2024',
    description: 'Led a team of four developers past 30+ competing teams with an ML-powered streaming platform featuring personalized recommendations and built-in accessibility tools.',
    image: '/Aura.jpg'
  },
];

const EvidenceButton = ({ label, title, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={`${label} for ${title}`}
    aria-haspopup="dialog"
    className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-1 text-sm font-medium opacity-75 transition-opacity hover:opacity-100 focus-visible:opacity-100"
  >
    {label} <ArrowUpRight size={14} aria-hidden="true" />
  </button>
);

const ExperienceSection = ({ sectionRef, onImageClick }) => {
  const { currentTheme, darkMode } = useTheme();
  const rowClass = `flex flex-col gap-3 border-b py-6 md:flex-row md:items-baseline md:gap-6 ${darkMode ? 'border-white/10' : 'border-black/10'}`;
  const dateClass = 'shrink-0 whitespace-nowrap text-sm tabular-nums opacity-75 md:w-44';

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="pb-14 pt-16 sm:pb-16 sm:pt-18"
      aria-label="Professional experience and achievements"
    >
      <motion.div
        className="max-w-6xl mx-auto px-6 md:px-10 w-full"
        {...sectionReveal}
      >
        <h2
          className="mb-4 text-3xl font-bold tracking-tight sm:mb-8 sm:text-4xl"
        >
          {'Professional '}
          <span style={{ color: currentTheme.primary }}>Experience</span>
        </h2>

        {experience.map(exp => (
          <article key={exp.company} className={rowClass}>
            <p className={dateClass}>{exp.date}</p>
            <div className="min-w-0">
              <h3 className="text-xl font-bold tracking-tight sm:text-2xl">{exp.title}</h3>
              <p className="mt-1 opacity-75">{exp.company}</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed opacity-85 sm:text-base">
                {exp.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}
              </ul>
              <EvidenceButton label="View certificate" title={exp.company} onClick={() => onImageClick(exp.image)} />
            </div>
          </article>
        ))}

        <div className="pt-20">
          <h3 id="achievements" className="scroll-mt-24 text-2xl font-bold tracking-tight sm:text-3xl">
            Achievements
          </h3>
          {achievements.map(achievement => (
            <article key={achievement.title} className={rowClass}>
              <p className={dateClass}>{achievement.date}</p>
              <div className="min-w-0">
                <h4 className="text-xl font-bold tracking-tight">{achievement.title}</h4>
                <p className="mt-2 text-sm leading-relaxed opacity-85 sm:text-base">{achievement.description}</p>
                <EvidenceButton label="View award" title={achievement.title} onClick={() => onImageClick(achievement.image)} />
              </div>
            </article>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default ExperienceSection;
