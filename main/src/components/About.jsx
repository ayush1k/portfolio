import React, { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { PortfolioContext } from '../context/PortfolioContext';

/* ── Reusable section heading ─────────────────────────────── */
const SectionHeading = ({ children, theme }) => {
  const headingColor = theme === 'dark' ? 'text-[#e8e6e1]' : 'text-gray-800';
  const divider      = theme === 'dark' ? 'border-[#2a2a28]' : 'border-gray-200';
  return (
    <h2 className={`text-base font-semibold border-b-2 border-dashed pb-2 mb-3 ${headingColor} ${divider}`}>
      {children}
    </h2>
  );
};

/* ── Inline **bold** markdown helper ──────────────────────── */
const renderBoldText = (text, strongClass) => {
  if (!text) return null;
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className={strongClass}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
};

const DOT_COLORS = {
  blue: 'bg-blue-500',
  orange: 'bg-orange-500',
  emerald: 'bg-emerald-500',
  violet: 'bg-violet-500',
  cyan: 'bg-cyan-500',
  pink: 'bg-pink-500',
};

const COL_SPANS = {
  1: 'md:col-span-1 lg:col-span-1',
  2: 'md:col-span-2 lg:col-span-2',
  3: 'md:col-span-2 lg:col-span-3',
};

/* ── About section ────────────────────────────────────────── */
const About = () => {
  const { theme } = useContext(ThemeContext);
  const { portfolio } = useContext(PortfolioContext);
  const about = portfolio.about || {};
  const paragraphs = Array.isArray(about.paragraphs) ? about.paragraphs : [];
  const cards = Array.isArray(about.cards) ? about.cards : [];

  const strongColor = theme === 'dark' ? 'text-[#c4b07a]' : 'text-gray-800';
  const bannerText  = theme === 'dark' ? 'text-[#c4b07a]/90' : 'text-gray-700';
  const bannerBg    = theme === 'dark'
    ? 'bg-gradient-to-br from-[#2a2418] via-[#272318] to-[#242016] border-[#5c4a1e] shadow-[inset_0_1px_0_rgba(212,188,122,0.06),0_1px_3px_rgba(0,0,0,0.3)]'
    : 'bg-orange-50 border-orange-200';
  const accentBar   = theme === 'dark'
    ? 'bg-gradient-to-b from-[#d4bc7a]/60 via-[#d4bc7a]/30 to-transparent'
    : 'bg-gradient-to-b from-orange-400/60 via-orange-300/30 to-transparent';

  const bentoCardBg = theme === 'dark'
    ? 'bg-[#242420]/30 border-[#2a2a28] hover:border-orange-500/40 hover:shadow-md hover:shadow-black/20'
    : 'bg-white/50 border-gray-200 hover:border-blue-300 hover:shadow-md hover:shadow-gray-200/50';

  const cardTitle     = theme === 'dark' ? 'text-[#e8e6e1]' : 'text-gray-800';
  const cardBody      = theme === 'dark' ? 'text-[#857f72]' : 'text-gray-600';
  const cardHighlight = theme === 'dark' ? 'text-[#c4b07a]' : 'text-gray-900';

  return (
    <section id="about" className="scroll-mt-20 space-y-4">
      <SectionHeading theme={theme}>About</SectionHeading>

      {/* Highlight banner */}
      {paragraphs.length > 0 && (
        <div className={`text-xs p-4 rounded-xl border relative overflow-hidden ${bannerBg}`}>
          <div className={`absolute left-0 top-3 bottom-3 w-[3px] rounded-full ${accentBar}`} />
          <div className="space-y-2.5 pl-2">
            {paragraphs.map((p, idx) => (
              <p key={idx} className={`leading-relaxed ${bannerText}`}>
                {renderBoldText(p, strongColor)}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Bento Box Grid */}
      {cards.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {cards.map((card, idx) => (
            <div
              key={`${card.title}-${idx}`}
              className={`${COL_SPANS[card.colSpan] || COL_SPANS[1]} p-3.5 rounded-xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-sm ${bentoCardBg}`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`w-2 h-2 rounded-full ${DOT_COLORS[card.dotColor] || DOT_COLORS.blue}`} />
                <h3 className={`text-xs font-semibold ${cardTitle}`}>{card.title}</h3>
              </div>
              <p className={`text-xs leading-relaxed ${cardBody}`}>
                {renderBoldText(card.text, cardHighlight)}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default About;
