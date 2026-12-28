import { ShieldCheck } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useScrollReveal } from '../hooks/useScrollReveal';

export function MembershipSection() {
  const { data } = usePortfolio();
  const membership = data.membership;
  const { ref, isVisible } = useScrollReveal<HTMLElement>();

  if (!membership || (!membership.organization && !membership.memberId)) {
    return null;
  }

  const fields = [
    { label: 'Member Name', value: membership.memberName },
    { label: 'IEEE Membership ID', value: membership.memberId, tabular: true, accent: true },
    { label: 'Membership Category', value: membership.category },
    { label: 'IEEE Section', value: membership.section },
    { label: 'Institution', value: membership.institution },
    { label: 'Membership Validity', value: membership.validity, tabular: true },
  ].filter((f) => f.value && f.value.trim());

  return (
    <section
      id="membership"
      ref={ref}
      className={`border-t border-[#F5F0E8]/[0.08] bg-[#0A0A0C] py-24 md:py-28 reveal ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-14">
          <div>
            <p className="text-[12px] font-medium tracking-[0.08em] text-[#D4B47C] tabular-nums mb-3">
              08. Professional Membership
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-medium tracking-[-0.02em] text-[#F5F0E8]">
              IEEE Student Membership
            </h2>
          </div>
          <p className="text-[14px] leading-[1.65] text-[#9C9486] max-w-[42ch]">
            Official student membership credentials with {membership.organization || 'IEEE'}.
          </p>
        </div>

        <article className="relative overflow-hidden rounded-sm border border-[#D4B47C]/35 bg-[radial-gradient(circle_at_top_right,rgba(212,180,124,0.12)_0%,#111115_56%,#0E0E12_100%)] p-7 sm:p-10 md:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 h-32 w-32 border-t-2 border-r-2 border-[#D4B47C]/45"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-8 mb-8 border-b border-[#F5F0E8]/[0.09]">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-[#D4B47C]/45 bg-[#D4B47C]/12 text-[#D4B47C]">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[11.5px] font-semibold tracking-[0.12em] uppercase text-[#D4B47C]">
                  {membership.organization}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#F5F0E8]">
                  {membership.category}
                </h3>
              </div>
            </div>

            {membership.memberId && (
              <div className="sm:text-right">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#9C9486]">
                  Membership ID
                </p>
                <p className="mt-1 font-sans text-xl sm:text-2xl font-semibold tracking-[0.08em] text-[#F5F0E8] tabular-nums">
                  {membership.memberId}
                </p>
              </div>
            )}
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-7">
            {fields.map((field) => (
              <div key={field.label}>
                <dt className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-[#9C9486] mb-1.5">
                  {field.label}
                </dt>
                <dd
                  className={`text-[15.5px] font-medium ${
                    field.accent ? 'text-[#D4B47C]' : 'text-[#F5F0E8]'
                  } ${field.tabular ? 'tabular-nums' : ''}`}
                >
                  {field.value}
                </dd>
              </div>
            ))}
          </dl>
        </article>
      </div>
    </section>
  );
}
