import { ExternalLink, FileText } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { getSafeExternalUrl } from '../utils/portfolioFilters';

export function CredentialsSection() {
  const { data } = usePortfolio();
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  const certifications = data.credentials.filter(
    (item) => (item.entryType ?? 'certification') !== 'achievement'
  );

  return (
    <section
      id="credentials"
      ref={ref}
      className={`border-t border-[#F5F0E8]/[0.08] bg-[#0A0A0C] py-24 md:py-32 reveal ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-16">
          <div>
            <p className="text-[12px] font-medium tracking-[0.08em] text-[#D4B47C] tabular-nums mb-3">
              06. Credentials
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-medium tracking-[-0.02em] text-[#F5F0E8]">
              Certifications &amp; Participations
            </h2>
          </div>
          <p className="text-[14px] leading-[1.65] text-[#9C9486] max-w-[44ch]">
            Courses, national-level symposia, workshops, industrial visits, and technical assessments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certifications.map((item, idx) => {
            const safeCertUrl = getSafeExternalUrl(item.certificateUrl ?? '');
            const certNo = item.certificateNumber?.trim();

            return (
              <article
                key={item.id}
                className="group relative flex flex-col justify-between rounded-sm bg-[#111115] hairline-border hover:border-[#D4B47C]/50 p-7 transition-colors duration-300"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4 border-b border-[#F5F0E8]/[0.08] pb-4">
                    <span className="text-[11.5px] font-medium tracking-[0.04em] text-[#D4B47C] leading-snug">
                      {item.category}
                    </span>
                    <span className="text-xs font-medium tabular-nums text-[#D4B47C]/75 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-serif text-[23px] leading-[1.22] font-medium text-[#F5F0E8]">
                      {item.title}
                    </h3>
                    {item.issuer && (
                      <p className="mt-2 text-[13px] font-medium text-[#C9C2B6]">
                        {item.issuer}
                        {item.date ? ` · ${item.date}` : ''}
                      </p>
                    )}
                    {!item.issuer && item.date && (
                      <p className="mt-2 text-[13px] font-medium text-[#C9C2B6] tabular-nums">
                        {item.date}
                      </p>
                    )}
                  </div>

                  <p className="text-[13.5px] leading-[1.68] text-[#C9C2B6]">
                    {item.description}
                  </p>
                </div>

                {(certNo || safeCertUrl || item.placeholderNote) && (
                  <div className="mt-6 pt-4 border-t border-[#F5F0E8]/[0.08] flex flex-wrap items-center justify-between gap-3">
                    {certNo ? (
                      <p className="text-[12px] text-[#9C9486] tabular-nums">
                        Certificate No:{' '}
                        <span className="text-[#F5F0E8] font-semibold tracking-[0.02em]">
                          {certNo}
                        </span>
                      </p>
                    ) : (
                      <span />
                    )}

                    {safeCertUrl ? (
                      <a
                        href={safeCertUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-sm border border-[#D4B47C]/45 px-3 py-1.5 text-[12px] font-medium text-[#D4B47C] hover:bg-[#D4B47C] hover:border-[#D4B47C] hover:text-[#0A0A0C] transition-colors"
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Certificate</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : (
                      !certNo &&
                      item.placeholderNote && (
                        <p className="text-[12px] text-[#9C9486] italic">
                          {item.placeholderNote}
                        </p>
                      )
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
