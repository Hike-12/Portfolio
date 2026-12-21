"use client";

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Moon, Search, Sun, X } from 'lucide-react';
import { ProjectGrid, requestSelectedWorksScroll } from '../components/ProjectsSection';
import ImageModal from '../components/ImageModal';
import { useTheme } from '../components/ThemeContext';
import { projects } from './archive';

const normalize = text => text.toLowerCase().replaceAll('.', '').replace(/[-_\s(),]+/g, ' ').trim();
const searchIndex = projects.map(({ title, repo, description, tech }) =>
  normalize([title, repo, description, ...tech].join(' ')).split(' ')
);

function matchesTerm(words, term) {
  if (term === 'js') return words.includes('javascript');
  if (term === 'ts') return words.includes('typescript');
  // Keep short technology names from matching words like “MongoDB” and “daily”.
  if (term === 'go' || term === 'ai') return words.includes(term);
  return words.some(word => word.includes(term));
}

export default function ProjectsPage() {
  const { darkMode, currentTheme, toggleTheme } = useTheme();
  const [imageSrc, setImageSrc] = useState(null);
  const [query, setQuery] = useState('');
  const searchRef = useRef(null);
  const terms = normalize(query).split(' ');
  const results = query
    ? projects.filter((_, index) => terms.every(term => matchesTerm(searchIndex[index], term)))
    : projects;

  function clearSearch() {
    setQuery('');
    searchRef.current?.focus();
  }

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
      <div className="mb-10 mt-4 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">All projects</h1>
        <div role="search" className="flex min-h-11 items-center gap-3 border-b border-current/25 transition-colors focus-within:border-current sm:w-80">
          <Search size={18} className="shrink-0 opacity-70" aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            aria-label="Search projects by name or technology"
            placeholder="Search projects or technologies"
            className="min-w-0 flex-1 bg-transparent py-2.5 placeholder:text-current/65 focus-visible:outline-none! sm:text-sm [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="grid size-11 shrink-0 cursor-pointer place-items-center opacity-70 hover:opacity-100 focus-visible:opacity-100"
            >
              <X size={17} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <p role="status" className={results.length ? 'sr-only' : 'text-sm opacity-75'}>
        {results.length
          ? `${results.length} ${results.length === 1 ? 'project' : 'projects'}`
          : 'No projects found. Try a different name or technology.'}
      </p>
      <ProjectGrid items={results} darkMode={darkMode} onImageClick={setImageSrc} />
      <ImageModal isOpen={Boolean(imageSrc)} imageSrc={imageSrc} onClose={() => setImageSrc(null)} />
    </main>
  );
}
