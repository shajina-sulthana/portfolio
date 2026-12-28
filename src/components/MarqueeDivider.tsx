import { usePortfolio } from '../context/PortfolioContext';

export function MarqueeDivider() {
  const { data } = usePortfolio();
  const items = data.marqueeItems.length > 0 ? data.marqueeItems : ['AI & Technology'];

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-[#F5F0E8]/[0.08] bg-[#0D0D10] py-4 select-none"
    >
      <div className="flex w-max animate-marquee items-center gap-10">
        {[...items, ...items, ...items, ...items].map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="flex items-center gap-10 whitespace-nowrap font-serif text-lg md:text-xl italic tracking-[0.02em] text-[#C9C2B6]"
          >
            <span>{item}</span>
            <span className="text-[#D4B47C]/65 not-italic text-xs">·</span>
          </span>
        ))}
      </div>
    </div>
  );
}
