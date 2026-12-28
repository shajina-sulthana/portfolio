import { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

interface ResumePreviewModalProps {
  open: boolean;
  onClose: () => void;
  onDownload: () => void;
}

export function ResumePreviewModal({
  open,
  onClose,
  onDownload,
}: ResumePreviewModalProps) {
  const { data } = usePortfolio();

  useEffect(() => {
    if (!open) {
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
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10"
    >
      <div
        className="absolute inset-0 bg-[#050507]/85 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90svh] w-full max-w-3xl flex-col overflow-hidden rounded-sm bg-[#111115] hairline-border shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-[#F5F0E8]/[0.09] px-6 py-4">
          <h3 id="resume-modal-title" className="text-[13px] font-semibold text-[#D4B47C]">
            Resume Preview
          </h3>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#D4B47C] px-4 py-1.5 text-[12.5px] font-semibold text-[#0A0A0C] hover:bg-[#E5CCA0] transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#F5F0E8]/15 text-[#F5F0E8] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 md:p-8 bg-[#0A0A0C]">
          <div className="mx-auto max-w-2xl rounded-sm bg-[#FFFFFF] border border-[#141416]/10 p-7 sm:p-10 text-[#141417] shadow-xl space-y-6">
            <header className="border-b border-[#141417]/15 pb-4">
              <h4 className="font-serif text-3xl font-semibold text-[#0A0A0C]">
                {data.profile.name}
              </h4>
              <p className="text-[13px] text-[#4E4A42] mt-1">{data.profile.roleLine}</p>
              <p className="text-[11.5px] text-[#6A6459] mt-2 leading-relaxed">
                {data.profile.location} · GitHub: {data.contact.githubUrl} · Email:{' '}
                {data.contact.email} · LinkedIn: {data.contact.linkedinUrl}
              </p>
            </header>

            <section>
              <h5 className="text-[11px] font-semibold tracking-[0.08em] text-[#8E7140] mb-1.5">
                Profile
              </h5>
              <p className="text-[12.5px] leading-relaxed text-[#2C2A26]">
                {data.profile.subtitle}
              </p>
            </section>

            <section>
              <h5 className="text-[11px] font-semibold tracking-[0.08em] text-[#8E7140] mb-1.5">
                Education
              </h5>
              {data.education.map((edu) => (
                <div key={edu.id} className="text-[12.5px] text-[#2C2A26]">
                  <p className="font-semibold text-[#0A0A0C]">{edu.degree}</p>
                  <p>
                    {edu.institution}, {edu.location} · {edu.stage} · CGPA: {edu.cgpa}
                  </p>
                </div>
              ))}
            </section>

            <section>
              <h5 className="text-[11px] font-semibold tracking-[0.08em] text-[#8E7140] mb-1.5">
                Technical Skills
              </h5>
              <div className="space-y-1 text-[12px] text-[#2C2A26]">
                {data.skillGroups.map((group) => (
                  <p key={group.id}>
                    <span className="font-semibold text-[#0A0A0C]">{group.title}:</span>{' '}
                    {group.items.join(', ')}
                  </p>
                ))}
              </div>
            </section>

            <section>
              <h5 className="text-[11px] font-semibold tracking-[0.08em] text-[#8E7140] mb-2">
                Selected Projects
              </h5>
              <div className="space-y-3 text-[12px] text-[#2C2A26]">
                {data.projects.map((project) => (
                  <div key={project.id}>
                    <p className="font-semibold text-[#0A0A0C]">{project.title}</p>
                    <p className="leading-relaxed mt-0.5">{project.description}</p>
                    <p className="text-[11px] text-[#6A6459] mt-0.5">
                      {project.technologies.join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h5 className="text-[11px] font-semibold tracking-[0.08em] text-[#8E7140] mb-1.5">
                Experience &amp; Internships
              </h5>
              {data.experience.map((exp) => (
                <div key={exp.id} className="text-[12px] text-[#2C2A26]">
                  <p className="font-semibold text-[#0A0A0C]">
                    {exp.organization} — {exp.role}
                    {exp.period ? ` (${exp.period})` : ''}
                  </p>
                  <p>{exp.summary}</p>
                </div>
              ))}
            </section>
          </div>
          <p className="mt-4 text-center text-[12px] text-[#9C9486]">
            {data.resume?.url
              ? `Uploaded PDF attached: ${data.resume.fileName || 'Resume.pdf'} — click Download PDF to open it.`
              : 'Generated dynamically from the latest published portfolio profile.'}
          </p>
        </div>
      </div>
    </div>
  );
}
