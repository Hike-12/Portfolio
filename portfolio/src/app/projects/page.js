"use client";

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ProjectGrid } from '../components/ProjectsSection';
import ImageModal from '../components/ImageModal';

export default function ProjectsPage() {
  const [imageSrc, setImageSrc] = useState(null);

  return (
    <main id="main-content" className="mx-auto min-h-screen max-w-7xl px-4 py-14 sm:px-6 sm:py-16 md:px-8">
      <Link href="/#projects" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium opacity-80 transition-opacity hover:opacity-100 focus-visible:opacity-100">
        <ArrowLeft size={16} aria-hidden="true" /> Back to portfolio
      </Link>
      <h1 className="mb-10 mt-4 text-3xl font-bold tracking-tight sm:text-4xl">All projects</h1>
      <ProjectGrid onImageClick={setImageSrc} />
      <ImageModal isOpen={Boolean(imageSrc)} imageSrc={imageSrc} onClose={() => setImageSrc(null)} />
    </main>
  );
}
