"use client";
import React, { useLayoutEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ImageOff } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTheme } from './ThemeContext';

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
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
      staggerChildren: 0.15
    }
  }
};

const projects = {
  restaurant: {
    title: 'Restaurant Booking System',
    description: 'Restaurant reservations with VR previews, QR code check-ins, and a chatbot.',
    tech: ['React', 'Django', 'SQLite', 'WebVR', 'QR Codes'],
    link: "https://coffee-cup-gamma.vercel.app/",
    github: 'https://github.com/Hike-12/Restaurant-Booking',
    image: '/Restaurant.png',
    preserveThumbnailEdges: true,
  },
  scribe: {
    title: "Notes App (Scribe)",
    description: "Real-time collaborative note-taking with rich text editing, live cursors, sharing, and PDF export.",
    tech: ["React", "Django", "Yjs", "WebSocket"],
    github: "https://github.com/Hike-12/Notes-App",
    link: "https://scribe-ruddy.vercel.app/",
    image: "/Scribe.png",
    thumbnailPosition: 'object-left-top origin-top-left'
  },
  solarSystem: {
    title: 'Solar System 3D',
    description: 'Interactive 3D solar system with realistic textures and orbital mechanics. A beautiful educational tool.',
    tech: ['Three.js', 'WebGL', 'JavaScript'],
    link: 'https://solar-system-mu-amber.vercel.app/',
    github: 'https://github.com/Hike-12/SolarSystem',
    image: '/SolarSystem.png',
    thumbnailPosition: 'object-right-top origin-top-right'
  },
  workspaces: {
    title: 'Workspaces',
    description: 'A workspace management dashboard with collaborative features using WebSockets and WebRTC.',
    tech: ['Express', 'React', 'Node.js'],
    github: 'https://github.com/Hike-12/Workspaces',
    link: 'https://focalpoint-gamma.vercel.app/',
    image: '/Work.png'
  },
  particles: {
    title: 'Particles to Dust',
    description: 'A visually striking landing page made with Three.js and React Three Fiber, featuring a dynamic particles effect.',
    tech: ['React', 'Three.js', 'R3F'],
    link: 'https://particles-to-dust.vercel.app/',
    github: 'https://github.com/Hike-12/particles',
    image: '/Dust.png',
    thumbnailPosition: 'object-right-top origin-top-right',
  },
  budgetly: {
    title: 'Budgetly',
    description: 'Track spending, plan budgets, and see where your money goes across web and mobile.',
    tech: ['Next.js', 'React Native', 'MongoDB', 'Node.js'],
    github: 'https://github.com/Hike-12/budget',
    link: 'https://budget-tracker-hike.vercel.app/',
    image: '/Budgetly.png',
  },
  /* 
  habitz: {
    title: 'Habitz – Habit Tracker',
    description: 'A gamified, AI-powered habit tracker with social accountability, challenges, and real-time visualizations. Keep your streaks alive.',
    tech: ['React', 'Node.js', 'MongoDB', 'Groq AI'],
    features: ['Streak Tracker', 'AI Coach', 'Visualizer'],
    github: 'https://github.com/Hike-12/HackHazard',
    link: 'https://habitz-three.vercel.app/',
    image: '/HabitTracker.png'
  }, 
  */
};

const allProjects = Object.values(projects);
const selectedProjects = [projects.scribe, projects.restaurant, projects.solarSystem];

let returnToSelectedWorks = false;

export function requestSelectedWorksScroll() {
  returnToSelectedWorks = true;
}

const ProjectCard = ({ project, darkMode, featured = false, onImageClick }) => {
  const [imgError, setImgError] = useState(false);
  const hairline = darkMode === undefined ? 'border-current/10' : darkMode ? 'border-white/10' : 'border-black/10';

  return (
    <motion.article
      variants={fadeInUp}
      className={`group min-w-0 ${featured ? 'grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12' : 'flex h-full flex-col'}`}
    >
      <div className={`relative aspect-video w-full overflow-hidden rounded-xl border ${hairline} ${featured ? 'lg:col-span-7' : ''}`}>
        {imgError ? (
          <div className="absolute inset-0 flex items-center justify-center gap-2 text-sm opacity-70">
            <ImageOff size={18} aria-hidden="true" />
            Preview unavailable
          </div>
        ) : (
          <button
            type="button"
            className="absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4"
            onClick={() => onImageClick(project.image)}
            aria-label={`View ${project.title} screenshot`}
          >
            <Image
              src={project.image}
              alt={`Screenshot of ${project.title}`}
              fill
              className={`h-full w-full ${project.preserveThumbnailEdges
                ? 'object-fill'
                : `object-cover ${project.thumbnailPosition ?? 'object-top origin-top'} motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]`}`}
              onError={() => setImgError(true)}
              sizes={featured ? '(min-width: 1024px) 58vw, 100vw' : '(min-width: 768px) 33vw, 100vw'}
              unoptimized
            />
          </button>
        )}
      </div>

      <div className={`flex min-w-0 flex-col ${featured ? 'lg:col-span-5' : 'flex-1 pt-4'}`}>
        {featured && <p className="mb-2 text-xs font-semibold uppercase tracking-widest opacity-60">Featured</p>}
        <h3 className={`tracking-tight ${featured ? 'text-3xl font-bold sm:text-4xl' : 'text-xl font-semibold'}`}>
          {project.title}
        </h3>
        <p className="mt-1 truncate text-sm opacity-70">
          {project.tech.slice(0, 3).join(' · ')}
        </p>
        <p className={`leading-relaxed opacity-85 ${featured ? 'mb-4 mt-4 max-w-sm text-base' : 'mb-3 mt-2 text-sm'}`}>
          {project.description}
        </p>

        <div className={`mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 text-sm ${featured ? 'pt-1' : `border-t pt-3 transition-colors duration-200 ${hairline} group-hover:border-current/20`}`}>
          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 opacity-75 transition-opacity hover:opacity-100 focus-visible:opacity-100"
              aria-label={`Live demo of ${project.title} (opens in a new tab)`}
            >
              Live <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 opacity-75 transition-opacity hover:opacity-100 focus-visible:opacity-100"
              aria-label={`GitHub repository for ${project.title} (opens in a new tab)`}
            >
              GitHub <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
};

export const ProjectGrid = ({ items = allProjects, darkMode, onImageClick }) => (
  <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
    {items.map(project => (
      <ProjectCard
        key={project.title}
        project={project}
        darkMode={darkMode}
        onImageClick={onImageClick}
      />
    ))}
  </div>
);

const ProjectsSection = ({ sectionRef, onImageClick }) => {
  const { darkMode, currentTheme } = useTheme();

  useLayoutEffect(() => {
    const legacyProjectLink = window.location.hash === '#projects';
    if (!returnToSelectedWorks && !legacyProjectLink) return;

    returnToSelectedWorks = false;
    sectionRef.current?.scrollIntoView({ behavior: 'instant' });
    if (legacyProjectLink) {
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, '', pathname + search);
    }
  }, [sectionRef]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="py-14 sm:py-16 px-4 sm:px-6 md:px-8"
      aria-label="Projects"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.05 }}
          variants={staggerContainer}
          className="flex flex-col gap-10 sm:gap-12"
        >
          <div className="text-center">
            <motion.div variants={fadeInUp} className="max-w-2xl mx-auto">
              <motion.h2
                className="text-3xl sm:text-4xl font-bold mb-4 sm:mb-6 tracking-tight"
                style={{ paddingBottom: '0.1em' }}
              >
                Selected{" "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.accent})`
                  }}
                >
                  Works
                </span>
              </motion.h2>
              <p className="text-base sm:text-lg opacity-80 leading-relaxed max-w-xl font-medium mx-auto text-balance">
                A collection of recent projects exploring web technologies, 3D experiences, and real-time collaboration.
              </p>
            </motion.div>
          </div>

          <ProjectCard project={projects.budgetly} darkMode={darkMode} onImageClick={onImageClick} featured />
          <ProjectGrid items={selectedProjects} darkMode={darkMode} onImageClick={onImageClick} />
          <motion.div variants={fadeInUp} className="text-center">
            <Link href="/projects" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium opacity-80 transition-opacity hover:opacity-100 focus-visible:opacity-100">
              View all projects <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default ProjectsSection;

