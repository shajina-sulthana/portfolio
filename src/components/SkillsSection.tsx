import { usePortfolio } from '../context/PortfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function SkillsSection() {
  const { data } = usePortfolio();
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  return (
    <section
      id="skills"
      ref={ref}
      className={`border-t border-[#F5F0E8]/[0.08] bg-[#0D0D10] py-24 md:py-32 reveal ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-16">
          <div>
            <p className="text-[12px] font-medium tracking-[0.08em] text-[#D4B47C] tabular-nums mb-3">
              02. Foundations
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-medium tracking-[-0.02em] text-[#F5F0E8]">
              Technical Skills
            </h2>
          </div>
          <p className="text-[14.5px] leading-[1.65] text-[#9C9486] max-w-[44ch]">
            A focused toolkit spanning programming, web development, embedded hardware workflows, and core AI disciplines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
          {data.skillGroups.map((group) => (
            <article
              key={group.id}
              className="group relative rounded-sm bg-[#111115] hairline-border p-8 md:p-10 transition-colors duration-300 hover:border-[#D4B47C]/45"
            >
              <div className="flex items-baseline justify-between gap-4 border-b border-[#F5F0E8]/[0.08] pb-5 mb-6">
                <h3 className="font-serif text-2xl md:text-[28px] font-medium text-[#F5F0E8] tracking-[-0.01em]">
                  {group.title}
                </h3>
                <span className="text-xs font-medium tabular-nums text-[#D4B47C]">
                  {group.index}
                </span>
              </div>

              <ul className="divide-y divide-[#F5F0E8]/[0.06]">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="py-3 text-[15px] text-[#C9C2B6] group-hover:text-[#F5F0E8] transition-colors duration-200 flex items-center justify-between"
                  >
                    <span>{item}</span>
                    <span
                      aria-hidden="true"
                      className="text-[#D4B47C]/60 text-xs transition-transform duration-200 group-hover:translate-x-0.5"
                    >
                      —
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
