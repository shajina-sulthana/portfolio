import { useEffect } from 'react';
import { ExternalLink, Github, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { getSafeExternalUrl } from '../utils/portfolioFilters';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) {
    return null;
  }

  const safeGithub = getSafeExternalUrl(project.githubUrl);
  const safeDemo = getSafeExternalUrl(project.liveDemoUrl ?? '');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10"
    >
      <div
        className="absolute inset-0 bg-[#050507]/85 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90svh] w-full max-w-4xl flex-col overflow-hidden rounded-sm bg-[#111115] hairline-border shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-[#F5F0E8]/[0.09] px-6 py-4">
          <div className="text-[12px] text-[#9C9486]">
            <span className="font-medium tabular-nums text-[#D4B47C] mr-2">
              {project.index}
            </span>
            <span>{project.domainLabel}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#F5F0E8]/15 text-[#F5F0E8] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto">
          <div className="aspect-[16/9] w-full overflow-hidden bg-[#16161B]">
            <img
              src={project.image}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
          </div>

          <div className="p-6 md:p-10 space-y-6">
            <div>
              <p className="text-[13px] font-medium text-[#D4B47C] mb-2">
                {project.subtitle}
              </p>
              <h3
                id="project-modal-title"
                className="font-serif text-3xl md:text-4xl font-medium text-[#F5F0E8] leading-[1.15]"
              >
                {project.title}
              </h3>
            </div>

            <p className="text-[15.5px] leading-[1.75] text-[#C9C2B6] max-w-[65ch]">
              {project.description}
            </p>

            <div className="border-t border-[#F5F0E8]/[0.09] pt-5">
              <p className="text-[12px] font-medium tracking-[0.06em] text-[#9C9486] mb-2.5">
                Technologies &amp; Focus Areas
              </p>
              <p className="text-[14px] leading-[1.8] text-[#F5F0E8]">
                {project.technologies.map((tech, idx) => (
                  <span key={tech} className="inline-block whitespace-nowrap">
                    <span>{tech}</span>
                    {idx < project.technologies.length - 1 && (
                      <span aria-hidden="true" className="mx-2 text-[#D4B47C]/60">
                        {' · '}
                      </span>
                    )}
                  </span>
                ))}
              </p>
            </div>

            <div className="border-t border-[#F5F0E8]/[0.09] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {safeGithub ? (
                  <a
                    href={safeGithub}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#D4B47C] px-6 py-3 text-[13px] font-semibold text-[#0A0A0C] hover:bg-[#E5CCA0] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Github className="h-4 w-4" aria-hidden="true" />
                    <span>View Repository</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <div className="text-[13px] text-[#9C9486] leading-relaxed">
                    <span className="text-[#F5F0E8] font-medium">
                      GitHub Repository:
                    </span>{' '}
                    Repository link will be published here once available.
                  </div>
                )}
                {safeDemo && (
                  <a
                    href={safeDemo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#F5F0E8]/20 px-5 py-3 text-[13px] font-medium text-[#F5F0E8] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center rounded-sm border border-[#F5F0E8]/20 px-5 py-2.5 text-[13px] text-[#F5F0E8] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
