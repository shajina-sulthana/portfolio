import { Award, ExternalLink, FileText } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { getSafeExternalUrl } from '../utils/portfolioFilters';

export function AchievementsSection() {
  const { data } = usePortfolio();
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  const achievements = data.credentials.filter(
    (item) => item.entryType === 'achievement'
  );

  if (achievements.length === 0) {
    return null;
  }

  return (
    <section
      id="achievements"
      ref={ref}
      className={`border-t border-[#F5F0E8]/[0.08] bg-[#0D0D10] py-24 md:py-28 reveal ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-14">
          <div>
            <p className="text-[12px] font-medium tracking-[0.08em] text-[#D4B47C] tabular-nums mb-3">
              07. Recognition
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-medium tracking-[-0.02em] text-[#F5F0E8]">
              Achievements &amp; Awards
            </h2>
          </div>
          <p className="text-[14px] leading-[1.65] text-[#9C9486] max-w-[42ch]">
            Academic honors and appreciation awarded during undergraduate engineering.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {achievements.map((item) => {
            const safeCertUrl = getSafeExternalUrl(item.certificateUrl ?? '');
            const certNo = item.certificateNumber?.trim();

            return (
              <article
                key={item.id}
                className="relative overflow-hidden rounded-sm border border-[#D4B47C]/40 bg-[linear-gradient(135deg,rgba(212,180,124,0.09)_0%,#111115_45%,#111115_100%)] p-8 sm:p-10 md:p-12 transition-colors duration-300 hover:border-[#D4B47C]/70"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#D4B47C] via-[#D4B47C]/45 to-transparent"
                />

                <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
                  <div className="flex flex-col sm:flex-row items-start gap-6">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-sm border border-[#D4B47C]/45 bg-[#D4B47C]/12 text-[#D4B47C]">
                      <Award className="h-6 w-6" aria-hidden="true" />
                    </div>

                    <div className="space-y-3 max-w-[60ch]">
                      <p className="text-[12px] font-medium tracking-[0.06em] uppercase text-[#D4B47C]">
                        {item.category}
                      </p>
                      <h3 className="font-serif text-3xl md:text-[34px] font-medium leading-[1.15] text-[#F5F0E8]">
                        {item.title}
                      </h3>
                      <p className="text-[15.5px] leading-[1.7] text-[#C9C2B6]">
                        {item.description}
                      </p>
                      {(item.issuer || item.date || certNo) && (
                        <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#9C9486]">
                          {item.issuer && (
                            <span>
                              Organization:{' '}
                              <span className="text-[#F5F0E8] font-medium">
                                {item.issuer}
                              </span>
                            </span>
                          )}
                          {item.date && (
                            <span className="tabular-nums">
                              Date:{' '}
                              <span className="text-[#F5F0E8]">{item.date}</span>
                            </span>
                          )}
                          {certNo && (
                            <span className="tabular-nums">
                              Ref:{' '}
                              <span className="text-[#F5F0E8]">{certNo}</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {safeCertUrl && (
                    <a
                      href={safeCertUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-2 self-start rounded-sm bg-[#D4B47C] px-4 py-2.5 text-[12.5px] font-semibold text-[#0A0A0C] hover:bg-[#E5CCA0] transition-colors"
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      <span>View Certificate</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
