import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowDownRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { getSafeExternalUrl, isConfiguredValue } from '../utils/portfolioFilters';

interface HeroSectionProps {
  onDownloadResume: () => void;
  onOpenResumePreview: () => void;
}

export function HeroSection({
  onDownloadResume,
  onOpenResumePreview,
}: HeroSectionProps) {
  const { data } = usePortfolio();
  const profile = data.profile;
  const contact = data.contact;
  const [portraitFailed, setPortraitFailed] = useState(false);
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 36, active: false });

  useEffect(() => {
    setPortraitFailed(false);
  }, [profile.portraitImage]);

  const handlePortraitPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = portraitWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const rotateY = (px - 0.5) * 7.5;
    const rotateX = (0.5 - py) * 5;
    setTilt({
      rotateX,
      rotateY,
      glowX: px * 100,
      glowY: py * 100,
      active: true,
    });
  };

  const handlePortraitPointerLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 36, active: false });
  };

  const githubSafe = getSafeExternalUrl(contact.githubUrl);
  const linkedinSafe = getSafeExternalUrl(contact.linkedinUrl);
  const hasEmail = isConfiguredValue(contact.email);

  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex flex-col justify-center overflow-hidden bg-[#0A0A0C] pt-24 pb-12 md:pt-28 md:pb-16"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-ambient-float absolute -top-32 left-[-10%] h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(212,180,124,0.12)_0%,rgba(212,180,124,0.03)_45%,transparent_72%)] blur-2xl" />
        <div className="absolute bottom-[-20%] right-[-6%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(245,240,232,0.04)_0%,transparent_70%)] blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#F5F0E8]/[0.1] to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-end">
          <div className="lg:col-span-7 flex flex-col justify-center pb-2 lg:pb-12 pt-2">
            <div className="mb-5">
              <p className="text-[13px] font-medium tracking-[0.08em] text-[#D4B47C]">
                {profile.roleLine}
              </p>
            </div>

            <p className="font-serif text-2xl sm:text-3xl text-[#C9C2B6] font-normal tracking-[-0.01em] mb-3">
              {profile.name}
            </p>

            <h1
              className="font-serif text-[clamp(2.65rem,5vw,4.65rem)] font-medium leading-[1.06] tracking-[-0.02em] text-[#F5F0E8] mb-7 max-w-[16ch]"
              style={{ textWrap: 'balance' }}
            >
              {profile.headline}
            </h1>

            <p className="text-[15px] md:text-base leading-[1.7] text-[#C9C2B6] max-w-[56ch] mb-10">
              {profile.subtitle}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3.5 sm:gap-4 mb-10">
              <a
                href="#projects"
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#D4B47C] px-7 py-3.5 text-[13px] font-semibold tracking-[0.02em] text-[#0A0A0C] hover:bg-[#E5CCA0] transition-colors duration-200 whitespace-nowrap shrink-0"
              >
                <span>View My Projects</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onDownloadResume}
                className="inline-flex items-center justify-center gap-2 rounded-sm border border-[#F5F0E8]/22 bg-[#F5F0E8]/[0.02] px-6 py-3.5 text-[13px] font-medium tracking-[0.02em] text-[#F5F0E8] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Resume</span>
              </button>

              <a
                href="#contact"
                className="inline-flex items-center justify-center self-start sm:self-center py-2 sm:py-3.5 px-1 text-[13px] font-medium tracking-[0.02em] text-[#C9C2B6] border-b border-[#F5F0E8]/25 hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors duration-200 whitespace-nowrap shrink-0"
              >
                Contact Me
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-[13px] text-[#9C9486]">
              {githubSafe && (
                <a
                  href={githubSafe}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#C9C2B6] hover:text-[#D4B47C] transition-colors"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
              )}

              {linkedinSafe ? (
                <a
                  href={linkedinSafe}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#C9C2B6] hover:text-[#D4B47C] transition-colors"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              ) : (
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 text-[#9C9486] hover:text-[#D4B47C] transition-colors"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
              )}

              {hasEmail ? (
                <a
                  href={`mailto:${contact.email}`}
                  className="inline-flex items-center gap-2 text-[#C9C2B6] hover:text-[#D4B47C] transition-colors"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Email</span>
                </a>
              ) : (
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 text-[#9C9486] hover:text-[#D4B47C] transition-colors"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Email</span>
                </a>
              )}

              <button
                type="button"
                onClick={onOpenResumePreview}
                className="text-[#9C9486] hover:text-[#F5F0E8] underline decoration-[#F5F0E8]/25 underline-offset-4 transition-colors cursor-pointer"
              >
                Preview CV
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-end">
            <div
              ref={portraitWrapRef}
              onPointerMove={handlePortraitPointerMove}
              onPointerLeave={handlePortraitPointerLeave}
              className="relative mx-auto w-full max-w-[430px] lg:max-w-[465px] [perspective:1400px]"
            >
              {/* Soft volumetric champagne studio rim glow behind the shoulders for calm 3D separation */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-10 -top-10 bottom-4 rounded-full bg-[radial-gradient(ellipse_at_50%_46%,rgba(212,180,124,0.16)_0%,rgba(212,180,124,0.05)_40%,transparent_72%)] blur-3xl"
                style={{
                  transform: tilt.active
                    ? `translate3d(${(tilt.glowX - 50) * 0.22}px, ${(tilt.glowY - 50) * 0.16}px, 0)`
                    : 'translate3d(0, 0, 0)',
                  transition: tilt.active ? 'transform 180ms ease-out' : 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />

              <figure
                className={`hero-portrait-3d relative aspect-[3/4] overflow-hidden bg-transparent ${tilt.active ? 'is-tilting' : ''}`}
                style={{
                  transform: tilt.active
                    ? `rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg) translate3d(0, -2px, 16px) scale(1.012)`
                    : 'rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)',
                }}
              >
                {!portraitFailed && profile.portraitImage ? (
                  <div className="hero-portrait-mask relative h-full w-full">
                    <img
                      src={profile.portraitImage}
                      alt={profile.portraitAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitFailed(true)}
                      className="h-full w-full object-cover object-top brightness-[1.02] contrast-[1.03] saturate-[0.98] select-none"
                    />
                    {/* Soft studio key-light sheen reacting subtly to pointer */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 mix-blend-soft-light transition-opacity duration-300"
                      style={{
                        opacity: tilt.active ? 0.5 : 0.22,
                        background: `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(245,240,232,0.48) 0%, rgba(212,180,124,0.18) 30%, transparent 64%)`,
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-sm bg-[#111115]/60 p-8 text-center">
                    <span className="font-serif text-6xl text-[#D4B47C] tracking-tight mb-4">
                      {profile.monogram}
                    </span>
                    <p className="text-sm text-[#F5F0E8]">{profile.name}</p>
                    <p className="mt-1 text-xs text-[#9C9486]">
                      {profile.location}
                    </p>
                  </div>
                )}

                {profile.portraitCaption && (
                  <figcaption className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-3 text-[12px] tracking-[0.02em] text-[#C9C2B6]">
                    <span>{profile.portraitCaption}</span>
                    <span className="text-[#D4B47C]/80">·</span>
                    <span className="text-[#D4B47C]">{profile.location}</span>
                  </figcaption>
                )}
              </figure>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 border-t border-[#F5F0E8]/[0.11] pt-8">
          <div>
            <p className="text-[12px] text-[#9C9486] mb-1.5">Discipline</p>
            <p className="text-sm md:text-[15px] font-medium text-[#F5F0E8]">
              {profile.degree}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#9C9486] mb-1.5">Academic Standing</p>
            <p className="text-sm md:text-[15px] font-semibold text-[#D4B47C] tabular-nums">
              CGPA {profile.cgpa}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#9C9486] mb-1.5">Institution</p>
            <p className="text-sm md:text-[15px] font-medium text-[#F5F0E8]">
              {profile.college}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#9C9486] mb-1.5">Status</p>
            <p className="text-sm md:text-[15px] font-medium text-[#F5F0E8]">
              {profile.academicYear}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
