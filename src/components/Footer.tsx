import { Github, Linkedin, Mail } from 'lucide-react';
import { NAV_LINKS } from '../data/portfolio';
import { usePortfolio } from '../context/PortfolioContext';
import { getSafeExternalUrl, isConfiguredValue } from '../utils/portfolioFilters';

export function Footer() {
  const { data } = usePortfolio();
  const year = new Date().getFullYear();
  const safeGithub = getSafeExternalUrl(data.contact.githubUrl);
  const safeLinkedin = getSafeExternalUrl(data.contact.linkedinUrl);
  const hasEmail = isConfiguredValue(data.contact.email);

  return (
    <footer className="border-t border-[#F5F0E8]/[0.09] bg-[#0A0A0C] py-14 md:py-16">
      <div className="mx-auto max-w-6xl px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-10 border-b border-[#F5F0E8]/[0.08]">
          <div>
            <a
              href="#home"
              className="font-serif text-2xl font-medium text-[#F5F0E8] hover:text-[#D4B47C] transition-colors"
            >
              {data.profile.name}
            </a>
            <p className="mt-1.5 text-[13px] text-[#9C9486]">
              {data.profile.roleLine} · {data.profile.location}
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap gap-6 text-[13px] text-[#C9C2B6]">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-[#D4B47C] transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              className="hover:text-[#D4B47C] transition-colors whitespace-nowrap"
            >
              Contact
            </a>
          </nav>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-8">
          <div className="space-y-1.5">
            <p className="text-[13px] text-[#C9C2B6]">{data.footerNote}</p>
            <p className="text-[12px] text-[#9C9486] tabular-nums">
              &copy; {year} {data.profile.name} &middot; All rights reserved.
            </p>
          </div>

          <div className="flex items-center gap-4">
            {safeGithub && (
              <a
                href={safeGithub}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#F5F0E8]/15 text-[#C9C2B6] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {safeLinkedin ? (
              <a
                href={safeLinkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#F5F0E8]/15 text-[#C9C2B6] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <a
                href="#contact"
                aria-label="LinkedIn profile"
                className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#F5F0E8]/12 text-[#9C9486] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors"
              >
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <a
              href={hasEmail ? `mailto:${data.contact.email}` : '#contact'}
              aria-label="Contact via email"
              className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#F5F0E8]/15 text-[#C9C2B6] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
