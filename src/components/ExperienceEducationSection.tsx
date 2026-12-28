import { usePortfolio } from '../context/PortfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function ExperienceEducationSection() {
  const { data } = usePortfolio();
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  return (
    <section
      id="experience"
      ref={ref}
      className={`border-t border-[#F5F0E8]/[0.08] bg-[#0D0D10] py-24 md:py-32 reveal ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20">
          <div>
            <p className="text-[12px] font-medium tracking-[0.08em] text-[#D4B47C] tabular-nums mb-3">
              04. Industry Exposure
            </p>
            <h2 className="font-serif text-4xl font-medium tracking-[-0.02em] text-[#F5F0E8] mb-10">
              Experience &amp; Internships
            </h2>

            <div className="space-y-6">
              {data.experience.map((item) => (
                <article
                  key={item.id}
                  className="rounded-sm bg-[#111115] hairline-border p-8 md:p-9 transition-colors duration-300 hover:border-[#D4B47C]/45"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] mb-3">
                    <span className="font-medium text-[#D4B47C]">{item.type}</span>
                    {item.period && (
                      <span className="text-[#9C9486] tabular-nums">{item.period}</span>
                    )}
                  </div>
                  <h3 className="font-serif text-2xl md:text-3xl font-medium text-[#F5F0E8] mb-1.5">
                    {item.organization}
                  </h3>
                  <p className="text-[15px] text-[#C9C2B6] mb-5">{item.role}</p>
                  <p className="text-[14.5px] leading-[1.7] text-[#C9C2B6] border-t border-[#F5F0E8]/[0.08] pt-5">
                    {item.summary}
                  </p>
                  {item.note && (
                    <p className="mt-4 text-[12px] text-[#9C9486]">{item.note}</p>
                  )}
                </article>
              ))}
            </div>
          </div>

          <div id="education">
            <p className="text-[12px] font-medium tracking-[0.08em] text-[#D4B47C] tabular-nums mb-3">
              05. Academic Foundation
            </p>
            <h2 className="font-serif text-4xl font-medium tracking-[-0.02em] text-[#F5F0E8] mb-10">
              Education
            </h2>

            <div className="space-y-6">
              {data.education.map((edu) => (
                <article
                  key={edu.id}
                  className="rounded-sm bg-[#111115] hairline-border p-8 md:p-9 transition-colors duration-300 hover:border-[#D4B47C]/45"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#9C9486] mb-3">
                    <span className="font-medium text-[#D4B47C]">
                      {edu.stage}
                      {edu.graduationYear ? ` · Class of ${edu.graduationYear}` : ''}
                    </span>
                    <span>{edu.location}</span>
                  </div>
                  <h3 className="font-serif text-2xl md:text-3xl font-medium text-[#F5F0E8] leading-[1.2] mb-2">
                    {edu.degree}
                  </h3>
                  <p className="text-[15px] text-[#C9C2B6] mb-5">{edu.institution}</p>
                  <div className="flex items-baseline justify-between border-t border-[#F5F0E8]/[0.08] pt-5">
                    <span className="text-[12.5px] text-[#9C9486]">
                      Cumulative Grade Point Average
                    </span>
                    <span className="font-sans text-xl font-semibold text-[#D4B47C] tabular-nums">
                      {edu.cgpa}
                    </span>
                  </div>
                  {edu.details && (
                    <p className="mt-4 text-[13.5px] leading-[1.65] text-[#C9C2B6] border-t border-[#F5F0E8]/[0.08] pt-4">
                      {edu.details}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
