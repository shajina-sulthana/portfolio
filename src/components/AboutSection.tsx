import { usePortfolio } from '../context/PortfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function AboutSection() {
  const { data } = usePortfolio();
  const profile = data.profile;
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  return (
    <section
      id="about"
      ref={ref}
      className={`bg-[#0A0A0C] py-24 md:py-32 reveal ${isVisible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <p className="text-[12px] font-medium tracking-[0.08em] text-[#D4B47C] tabular-nums mb-3">
              01. Profile
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-medium tracking-[-0.02em] text-[#F5F0E8] leading-[1.1]">
              About Me
            </h2>
            <p className="mt-5 text-[14px] leading-[1.65] text-[#9C9486] max-w-[30ch]">
              {profile.aboutSummary}
            </p>
          </div>

          <div className="lg:col-span-8 space-y-12">
            <div className="space-y-6">
              {profile.aboutParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-[15.5px] md:text-[17px] leading-[1.78] text-[#C9C2B6] max-w-[65ch]"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 border-t border-[#F5F0E8]/[0.09] pt-10">
              <div>
                <h3 className="text-[12px] font-medium tracking-[0.06em] text-[#9C9486] mb-3">
                  Education Snapshot
                </h3>
                <p className="font-serif text-2xl text-[#F5F0E8] leading-snug">
                  {profile.degree}
                </p>
                <p className="mt-2 text-sm text-[#C9C2B6]">
                  {profile.college}
                  <span aria-hidden="true" className="mx-2 text-[#9C9486]">
                    {' · '}
                  </span>
                  {profile.location}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#D4B47C] tabular-nums">
                  CGPA: {profile.cgpa}
                </p>
              </div>

              <div>
                <h3 className="text-[12px] font-medium tracking-[0.06em] text-[#9C9486] mb-3">
                  Career Interests
                </h3>
                <ul className="divide-y divide-[#F5F0E8]/[0.08]">
                  {profile.careerInterests.map((role) => (
                    <li
                      key={role}
                      className="py-2.5 text-[15px] text-[#F5F0E8] flex items-center justify-between"
                    >
                      <span>{role}</span>
                      <span aria-hidden="true" className="h-px w-6 bg-[#D4B47C]/55" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
