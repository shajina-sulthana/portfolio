import { useState } from 'react';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { PROJECT_FILTERS } from '../data/portfolio';
import { usePortfolio } from '../context/PortfolioContext';
import type { ProjectCategory, ProjectItem } from '../types/portfolio';
import { filterProjects, getSafeExternalUrl } from '../utils/portfolioFilters';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const { data } = usePortfolio();
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const { ref, isVisible } = useScrollReveal<HTMLElement>(0.08);

  const visibleProjects = filterProjects(data.projects, activeFilter);

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      id="projects"
      ref={ref}
      className={`border-t border-[#F5F0E8]/[0.08] bg-[#0A0A0C] py-24 md:py-32 reveal ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 md:mb-16">
          <div>
            <p className="text-[12px] font-medium tracking-[0.08em] text-[#D4B47C] tabular-nums mb-3">
              03. Selected Work
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-medium tracking-[-0.02em] text-[#F5F0E8]">
              Featured Projects
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by domain"
            className="flex flex-wrap items-center gap-1 rounded-sm bg-[#111115] p-1 hairline-border w-fit"
          >
            {PROJECT_FILTERS.map((filter) => {
              const isSelected = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`px-3.5 py-2 text-[12.5px] font-medium tracking-[0.01em] rounded-sm transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#D4B47C] text-[#0A0A0C]'
                      : 'text-[#C9C2B6] hover:text-[#F5F0E8]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleProjects.map((project, idx) => {
            const isHeroFeature =
              activeFilter === 'all' && project.isFeatured && idx === 0;
            const safeGithub = getSafeExternalUrl(project.githubUrl);
            const safeDemo = getSafeExternalUrl(project.liveDemoUrl ?? '');

            return (
              <article
                key={project.id}
                className={`group flex flex-col overflow-hidden rounded-sm bg-[#111115] hairline-border transition-colors duration-300 hover:border-[#D4B47C]/45 ${
                  isHeroFeature
                    ? 'md:col-span-2 lg:col-span-3 lg:grid lg:grid-cols-12'
                    : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  aria-label={`Inspect project details for ${project.title}`}
                  className={`relative block overflow-hidden bg-[#16161B] text-left cursor-pointer focus-visible:outline-offset-[-2px] ${
                    isHeroFeature
                      ? 'aspect-[4/3] lg:aspect-auto lg:col-span-7 lg:min-h-[420px]'
                      : 'aspect-[4/3] w-full'
                  }`}
                >
                  {project.image && !failedImages[project.id] ? (
                    <img
                      src={project.image}
                      alt={project.imageAlt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => handleImageError(project.id)}
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#16161B] p-6 text-center">
                      <span className="font-serif text-4xl text-[#D4B47C] tabular-nums mb-2">
                        {project.index}
                      </span>
                      <span className="text-xs text-[#9C9486]">
                        {project.domainLabel}
                      </span>
                    </div>
                  )}
                </button>

                <div
                  className={`flex flex-1 flex-col justify-between p-7 md:p-8 ${
                    isHeroFeature ? 'lg:col-span-5 lg:p-10' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 text-[12px] text-[#9C9486] mb-4">
                      <span>{project.domainLabel}</span>
                      <span className="font-medium tabular-nums text-[#D4B47C]">
                        {project.index}
                      </span>
                    </div>

                    <h3
                      className={`font-serif font-medium text-[#F5F0E8] leading-[1.2] tracking-[-0.01em] mb-4 ${
                        isHeroFeature ? 'text-2xl md:text-3xl' : 'text-2xl'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="text-left hover:text-[#D4B47C] transition-colors cursor-pointer"
                      >
                        {project.title}
                      </button>
                    </h3>

                    <p className="text-[14.5px] leading-[1.7] text-[#C9C2B6] mb-6">
                      {project.description}
                    </p>

                    <p className="text-[12.5px] leading-[1.8] text-[#9C9486] border-t border-[#F5F0E8]/[0.08] pt-4">
                      {project.technologies.map((tech, techIdx) => (
                        <span key={tech} className="inline-block whitespace-nowrap">
                          <span>{tech}</span>
                          {techIdx < project.technologies.length - 1 && (
                            <span aria-hidden="true" className="mx-2 text-[#D4B47C]/60">
                              {' · '}
                            </span>
                          )}
                        </span>
                      ))}
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#F5F0E8]/[0.08]">
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#F5F0E8] hover:text-[#D4B47C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>View Details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <div className="flex flex-wrap items-center gap-4">
                      {safeDemo && (
                        <a
                          href={safeDemo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#D4B47C] hover:text-[#E5CCA0] transition-colors whitespace-nowrap shrink-0"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Live Demo</span>
                        </a>
                      )}
                      {safeGithub ? (
                        <a
                          href={safeGithub}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[12.5px] text-[#C9C2B6] hover:text-[#D4B47C] transition-colors whitespace-nowrap shrink-0"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>GitHub</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="inline-flex items-center gap-1.5 text-[12.5px] text-[#9C9486] hover:text-[#D4B47C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Repository Pending</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
