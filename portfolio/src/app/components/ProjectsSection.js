"use client";
import React, { useLayoutEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ImageOff } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useTheme } from './ThemeContext';
import ProjectVideo from './ProjectVideo';
import { selectedProjects } from '../projects/selected';
import { sectionReveal } from './sectionReveal';

const [featuredProject, ...otherProjects] = selectedProjects;

let returnToSelectedWorks = false;

export function requestSelectedWorksScroll() {
  returnToSelectedWorks = true;
}

const ProjectCard = React.memo(function ProjectCard({ project, darkMode, featured = false, showDemo, onImageClick }) {
  const [imgError, setImgError] = useState(false);
  const [previewActive, setPreviewActive] = useState(false);
  const hairline = darkMode === undefined ? 'border-current/10' : darkMode ? 'border-white/10' : 'border-black/10';
  const hasDemo = Boolean(showDemo && project.video);

  return (
    <article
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
            onClick={() => onImageClick(project.image, project.video)}
            onMouseEnter={hasDemo ? () => setPreviewActive(true) : undefined}
            onMouseLeave={hasDemo ? () => setPreviewActive(false) : undefined}
            onFocus={hasDemo ? () => setPreviewActive(true) : undefined}
            onBlur={hasDemo ? () => setPreviewActive(false) : undefined}
            aria-label={project.video ? `Play ${project.title} demo` : `View ${project.title} screenshot`}
          >
            <span className="absolute inset-0 origin-top motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]">
              <Image
                src={project.image}
                alt={`Screenshot of ${project.title}`}
                fill
                className="object-cover object-top"
                onError={() => setImgError(true)}
                sizes={featured ? '(min-width: 1024px) 600px, 100vw' : '(min-width: 1280px) 384px, (min-width: 768px) 33vw, 100vw'}
              />
              {hasDemo && <ProjectVideo src={project.video} active={previewActive} />}
            </span>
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
          {project.repo && (
            <a
              href={`https://github.com/Hike-12/${project.repo}`}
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
    </article>
  );
});

export const ProjectGrid = ({ items, darkMode, onImageClick, showDemos = false }) => (
  <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
    {items.map(project => (
      <ProjectCard
        key={project.title}
        project={project}
        showDemo={showDemos}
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
      className="py-14 sm:py-16"
      aria-label="Projects"
    >
      <div className="max-w-6xl mx-auto px-6 md:px-10 w-full">
        <motion.div
          {...sectionReveal}
          className="flex flex-col gap-10 sm:gap-12"
        >
          <div>
            <div className="max-w-2xl">
              <h2
                className="text-3xl sm:text-4xl font-bold mb-4 sm:mb-6 tracking-tight"
                style={{ paddingBottom: '0.1em' }}
              >
                {"Selected "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.accent})`
                  }}
                >
                  Works
                </span>
              </h2>
              <p className="text-base sm:text-lg opacity-80 leading-relaxed max-w-xl font-medium text-balance">
                A collection of recent projects exploring web technologies, 3D experiences, and real-time collaboration.
              </p>
            </div>
          </div>

          <ProjectCard project={featuredProject} darkMode={darkMode} onImageClick={onImageClick} featured showDemo />
          <ProjectGrid items={otherProjects} darkMode={darkMode} onImageClick={onImageClick} showDemos />
          <div className="text-center">
            <Link href="/projects" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium opacity-80 transition-opacity hover:opacity-100 focus-visible:opacity-100">
              View all projects <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ProjectsSection;

