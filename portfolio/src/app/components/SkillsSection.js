"use client";
import React from 'react';
import { motion } from 'framer-motion';
import {
  SiJavascript, SiPython, SiHtml5, SiCss3,
  SiReact, SiTailwindcss, SiThreedotjs, SiWebgl,
  SiNodedotjs, SiExpress, SiDjango, SiFlask, SiFastapi,
  SiMongodb, SiMysql, SiPostgresql,
  SiGithub, SiVercel, SiRender,
  SiPandas, SiNumpy, SiDocker, SiChartdotjs
} from 'react-icons/si';
import { MdVrpano } from 'react-icons/md';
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

const skills = [
  { name: 'JavaScript', category: 'Language', icon: <SiJavascript className="text-[#F7DF1E]" size={22} /> },
  { name: 'Python', category: 'Language', icon: <SiPython className="text-[#3776AB]" size={22} /> },
  { name: 'HTML', category: 'Language', icon: <SiHtml5 className="text-[#E34F26]" size={22} /> },
  { name: 'CSS', category: 'Language', icon: <SiCss3 className="text-[#1572B6]" size={22} /> },
  { name: 'React', category: 'Frontend', icon: <SiReact className="text-[#61DAFB]" size={22} /> },
  { name: 'Tailwind CSS', category: 'Frontend', icon: <SiTailwindcss className="text-[#06B6D4]" size={22} /> },
  { name: 'Three.js', category: 'Frontend', icon: <SiThreedotjs className="text-black [[data-theme=dark]_&]:text-[#F1EFEC]" size={22} /> },
  { name: 'WebGL', category: 'Frontend', icon: <SiWebgl className="text-[#990000] [[data-theme=dark]_&]:text-[#FF6467]" size={22} /> },
  { name: 'WebVR', category: 'Frontend', icon: <MdVrpano className="text-[#FF4154]" size={22} /> },
  { name: 'Node.js', category: 'Backend', icon: <SiNodedotjs className="text-[#339933]" size={22} /> },
  { name: 'Express.js', category: 'Backend', icon: <SiExpress className="text-black [[data-theme=dark]_&]:text-[#F1EFEC]" size={22} /> },
  { name: 'Django', category: 'Backend', icon: <SiDjango className="text-[#092E20] [[data-theme=dark]_&]:text-[#83C9A0]" size={22} /> },
  { name: 'Flask', category: 'Backend', icon: <SiFlask className="text-black [[data-theme=dark]_&]:text-[#F1EFEC]" size={22} /> },
  { name: 'FastAPI', category: 'Backend', icon: <SiFastapi className="text-[#009688]" size={22} /> },
  { name: 'MongoDB', category: 'Database', icon: <SiMongodb className="text-[#47A248]" size={22} /> },
  { name: 'MySQL', category: 'Database', icon: <SiMysql className="text-[#4479A1] [[data-theme=dark]_&]:text-[#7CB9DD]" size={28} /> },
  { name: 'PostgreSQL', category: 'Database', icon: <SiPostgresql className="text-[#336791] [[data-theme=dark]_&]:text-[#7CB9DD]" size={22} /> },
  { name: 'Git & GitHub', category: 'Tool', icon: <SiGithub className="text-[#181717] [[data-theme=dark]_&]:text-[#F1EFEC]" size={22} /> },
  { name: 'Vercel', category: 'Tool', icon: <SiVercel className="text-black [[data-theme=dark]_&]:text-[#F1EFEC]" size={22} /> },
  { name: 'Render', category: 'Tool', icon: <SiRender className="text-[#46E3B7]" size={22} /> },
  { name: 'Docker', category: 'Tool', icon: <SiDocker className="text-[#2496ED]" size={22} /> },
  { name: 'Pandas', category: 'Library', icon: <SiPandas className="text-[#150458] [[data-theme=dark]_&]:text-[#C4B5FD]" size={22} /> },
  { name: 'NumPy', category: 'Library', icon: <SiNumpy className="text-[#013243] [[data-theme=dark]_&]:text-[#7CB9DD]" size={22} /> },
  { name: 'Matplotlib', category: 'Library', icon: <SiChartdotjs className="text-[#11557c] [[data-theme=dark]_&]:text-[#7CB9DD]" size={22} /> },
];

const categoryLabels = {
  Language: 'Languages',
  Frontend: 'Frontend',
  Backend: 'Backend',
  Database: 'Databases',
  Tool: 'Tools & Platforms',
  Library: 'Libraries',
};

const SkillsSection = ({ sectionRef }) => {
  const { darkMode, currentTheme } = useTheme();

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="py-14 sm:py-16 px-3 sm:px-6"
      aria-label="Technical skills"
    >
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={staggerContainer}
        >
          <motion.h2
            variants={fadeInUp}
            className="text-3xl sm:text-4xl font-bold text-center mb-10 sm:mb-16 tracking-tight"
            style={{ paddingBottom: '0.2em' }}
          >
            Technical{" "}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.accent})`
              }}
            >
              Skills
            </span>
          </motion.h2>

          {Object.entries(categoryLabels).map(([category, label]) => (
            <motion.div
              key={category}
              variants={fadeInUp}
              className={`flex flex-col gap-4 border-b py-5 md:flex-row md:items-baseline md:gap-6 ${darkMode ? 'border-white/10' : 'border-black/10'}`}
            >
              <h3 className="shrink-0 text-lg font-semibold md:w-52">{label}</h3>
              <ul role="list" className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">
                {skills.filter(skill => skill.category === category).map(skill => (
                  <li
                    key={skill.name}
                    className="group flex items-center gap-2 text-sm font-medium motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-0.5"
                  >
                    <span
                      aria-hidden="true"
                      className={`flex size-7 shrink-0 items-center justify-center opacity-70 grayscale brightness-0 group-hover:opacity-100 group-hover:filter-none motion-safe:transition-[filter,opacity] motion-safe:duration-200 ${darkMode ? 'invert' : ''}`}
                    >
                      {skill.icon}
                    </span>
                    <span>{skill.name}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default SkillsSection;
