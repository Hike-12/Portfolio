"use client";

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { ProjectGrid, requestSelectedWorksScroll } from '../components/ProjectsSection';
import ImageModal from '../components/ImageModal';
import { useTheme } from '../components/ThemeContext';

export default function ProjectsPage() {
  const { darkMode, currentTheme, toggleTheme } = useTheme();
  const [imageSrc, setImageSrc] = useState(null);

  return (
    <main id="main-content" className="mx-auto min-h-screen max-w-7xl px-4 py-14 sm:px-6 sm:py-16 md:px-8">
      <header className="flex items-center justify-between gap-4">
        <Link
          href="/"
          scroll={false}
          onNavigate={requestSelectedWorksScroll}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium opacity-80 transition-opacity hover:opacity-100 focus-visible:opacity-100"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to portfolio
        </Link>
        <button
          type="button"
          onClick={() => toggleTheme()}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform motion-safe:hover:scale-110 motion-safe:active:scale-95"
          style={{ backgroundColor: currentTheme.cardBg, color: currentTheme.primary }}
        >
          {darkMode ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
        </button>
      </header>
      <h1 className="mb-10 mt-4 text-3xl font-bold tracking-tight sm:text-4xl">All projects</h1>
      <ProjectGrid onImageClick={setImageSrc} />
      <ImageModal isOpen={Boolean(imageSrc)} imageSrc={imageSrc} onClose={() => setImageSrc(null)} />
    </main>
  );
}
