"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useTheme } from './ThemeContext';

const fadeInUp = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const experience = [
  {
    title: 'Software Development Engineer Intern',
    company: 'LearnLynk',
    date: 'Dec 2025 – May 2026',
    image: '/Learnlynk.png',
    bullets: [
      'Shipped 10+ production features across admin, lead, and student-facing platforms.',
      'Improved API and database performance by optimizing queries and refactoring backend code.',
      'Built multi-tenant workflows with role-based permissions and audit logging.',
      'Automated document processing and operational workflows through backend integrations.',
      'Resolved production bugs across frontend and backend systems.'
    ]
  },
  {
    title: 'Full-Stack Development Intern',
    company: 'Rayeva',
    date: 'Aug – Nov 2025',
    image: '/Rayeva.png',
    bullets: [
      'Shipped catalog, checkout, and onboarding with React, Node.js, and PostgreSQL.',
      'Built seller dashboards that helped onboard 10+ sustainable brands.',
      'Developed AI-powered onboarding tools that reduced setup time by about 30%.',
      'Integrated APIs for order management and sustainability tracking.',
      'Launched impact reporting for 100+ purchases.'
    ]
  },
  {
    title: 'Frontend Development Intern',
    company: 'Trip Value',
    date: 'Jan – Mar 2025',
    image: '/Trip.jpg',
    bullets: [
      'Built responsive, interactive frontend features in React.',
      'Contributed to API integrations and server-side logic with Node.js and Express.',
      'Debugged, tested, and optimized frontend and backend components with the team.',
      'Gained hands-on experience with Git and REST API design.'
    ]
  }
];

const achievements = [
  {
    title: '1st Runner-Up · Google GenAI Hackathon',
    date: 'Nov 2025',
    description: 'Developed an AI-powered tool to detect and minimize the spread of misinformation, utilizing Google\'s APIs to analyze content credibility. Our solution was recognized for its innovative approach to combating fake news and promoting accurate information dissemination.',
    image: '/Genai.jpg'
  },
  {
    title: 'Domain Winner · SunHacks',
    date: 'Aug 2025',
    description: 'Developed a generative AI platform that enables students to create personalized learning plans and study materials. The solution also features an AI-powered viva simulator to help students prepare for oral exams with realistic, adaptive questioning.',
    image: '/Sunhacks.png'
  },
  {
    title: '1st Place · AuraFlix Hackathon',
    date: 'Sep 2024',
    description: 'Led a team of four developers to create a machine learning-powered video streaming platform that won first place among 30+ competing teams. Our solution featured personalized content recommendations and innovative accessibility features.',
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
  const rowClass = `flex flex-col gap-3 border-b py-8 md:flex-row md:items-baseline md:gap-6 ${darkMode ? 'border-white/10' : 'border-black/10'}`;
  const dateClass = 'shrink-0 whitespace-nowrap text-sm tabular-nums opacity-75 md:w-44';

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="px-3 pb-14 pt-16 sm:px-6 sm:pb-16 sm:pt-18"
      aria-label="Professional experience and achievements"
    >
      <motion.div
        className="mx-auto max-w-4xl"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={staggerContainer}
      >
        <motion.h2
          variants={fadeInUp}
          className="mb-4 text-center text-3xl font-bold tracking-tight sm:mb-8 sm:text-4xl"
        >
          Professional{' '}
          <span style={{ color: currentTheme.primary }}>Experience</span>
        </motion.h2>

        {experience.map(exp => (
          <motion.article key={exp.company} variants={fadeInUp} className={rowClass}>
            <p className={dateClass}>{exp.date}</p>
            <div className="min-w-0">
              <h3 className="text-xl font-bold tracking-tight sm:text-2xl">{exp.title}</h3>
              <p className="mt-1 opacity-75">{exp.company}</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed opacity-85 sm:text-base">
                {exp.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}
              </ul>
              <EvidenceButton label="View certificate" title={exp.company} onClick={() => onImageClick(exp.image)} />
            </div>
          </motion.article>
        ))}

        <motion.div variants={fadeInUp} className="pt-20">
          <h3 id="achievements" className="scroll-mt-24 text-center text-2xl font-bold tracking-tight sm:text-3xl">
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
        </motion.div>
      </motion.div>
    </section>
  );
};

export default ExperienceSection;
