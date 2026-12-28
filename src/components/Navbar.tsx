import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_LINKS } from '../data/portfolio';
import { usePortfolio } from '../context/PortfolioContext';

export function Navbar() {
  const { data } = usePortfolio();
  const profile = data.profile;
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);

      const scrollPos = window.scrollY + 180;
      let current = '';
      for (const link of NAV_LINKS) {
        const el = document.querySelector<HTMLElement>(link.href);
        if (el && el.offsetTop <= scrollPos) {
          current = link.href;
        }
      }
      const contactEl = document.querySelector<HTMLElement>('#contact');
      if (contactEl && contactEl.offsetTop <= scrollPos) {
        current = '#contact';
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
          scrolled
            ? 'bg-[#0A0A0C]/90 backdrop-blur-md border-b border-[#F5F0E8]/[0.09]'
            : 'bg-[#0A0A0C]/55 backdrop-blur-sm border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 md:h-20 max-w-6xl items-center justify-between gap-8 px-6 lg:px-10">
          <a
            href="#home"
            className="font-serif text-xl md:text-2xl font-medium tracking-[-0.01em] text-[#F5F0E8] hover:text-[#D4B47C] transition-colors whitespace-nowrap shrink-0"
          >
            {profile.name}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 text-[13px] tracking-[0.02em] transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#D4B47C] font-medium'
                      : 'text-[#C9C2B6] hover:text-[#F5F0E8]'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`block h-px bg-[#D4B47C] transition-transform duration-200 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#contact"
              className={`hidden lg:inline-flex items-center justify-center border px-5 py-2 text-[13px] font-medium tracking-[0.02em] transition-colors duration-200 whitespace-nowrap shrink-0 rounded-sm ${
                activeSection === '#contact'
                  ? 'border-[#D4B47C] bg-[#D4B47C] text-[#0A0A0C]'
                  : 'border-[#D4B47C]/45 bg-transparent text-[#F5F0E8] hover:border-[#D4B47C] hover:bg-[#D4B47C] hover:text-[#0A0A0C]'
              }`}
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-sm border border-[#F5F0E8]/15 text-[#F5F0E8] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-300 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="absolute inset-0 bg-[#0A0A0C]/96 backdrop-blur-xl"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
        <nav className="relative z-10 flex h-full flex-col justify-center px-8 pt-16">
          <div className="space-y-2 border-b border-[#F5F0E8]/10 pb-8">
            {NAV_LINKS.map((link, idx) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="flex items-baseline gap-4 py-3 font-serif text-3xl text-[#F5F0E8] hover:text-[#D4B47C] transition-colors"
              >
                <span className="font-sans text-xs tabular-nums text-[#D4B47C]">
                  0{idx + 1}
                </span>
                <span>{link.label}</span>
              </a>
            ))}
          </div>
          <div className="pt-8">
            <a
              href="#contact"
              onClick={handleLinkClick}
              className="inline-flex w-full items-center justify-center rounded-sm bg-[#D4B47C] px-6 py-3.5 text-sm font-semibold text-[#0A0A0C] hover:bg-[#E5CCA0] transition-colors"
            >
              Contact Me
            </a>
          </div>
        </nav>
      </div>
    </>
  );
}
