import React from 'react';
import { Code, Cpu, Check, ArrowRight, ArrowLeftRight } from 'lucide-react';
import { motion } from 'framer-motion';

const BUILDER_ITEMS = [
  'Full-stack application development',
  'React.js and Next.js interfaces',
  'Node.js, Express.js & Spring Boot',
  'REST API & database architecture',
  'Docker containerization & AWS',
];

const RESEARCHER_ITEMS = [
  'Deep learning vision (CNN, VGG16/19)',
  'Rice leaf disease pathology',
];

const RESEARCHER_EXTENDED = [
  'Legal RAG & ChromaDB retrieval',
  'APSURS & RITSCON publications',
];

/**
 * Corner circuit accent SVG matching the bottom glows of the right stacked dark-glass panels.
 */
const CornerAura = ({ idSuffix }) => (
  <svg
    className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-20 opacity-45"
    viewBox="0 0 360 80"
    fill="none"
    preserveAspectRatio="none"
  >
    <defs>
      <linearGradient id={`cardWave-${idSuffix}`} x1="0" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FF5500" stopOpacity="0.7" />
        <stop offset="50%" stopColor="#FF5500" stopOpacity="0.06" />
        <stop offset="100%" stopColor="#FF5500" stopOpacity="0.75" />
      </linearGradient>
    </defs>
    <path d="M0 64 Q 90 36 180 68 T 360 54" stroke={`url(#cardWave-${idSuffix})`} strokeWidth="1" />
    <path d="M0 72 Q 90 48 180 75 T 360 64" stroke={`url(#cardWave-${idSuffix})`} strokeWidth="0.9" />
  </svg>
);

/**
 * Right Column: Two Stacked Interactive Dimension Cards (The Builder & The Researcher)
 */
const BuilderResearcher = ({
  activeDimension,
  onSelectDimension,
  onViewArchitecture,
}) => {
  const isBuilderActive = activeDimension === 'builder';
  const isResearcherActive = activeDimension === 'researcher';

  return (
    <div className="flex flex-col gap-5 h-full">

      {/* CARD 1: THE BUILDER */}
      <motion.div
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.99 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        onClick={() => onSelectDimension('builder')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectDimension('builder');
          }
        }}
        className={`about-panel cursor-pointer relative rounded-[28px] p-5 sm:p-6 flex flex-col justify-between flex-1 overflow-hidden transition-all duration-300 ${
          isBuilderActive
            ? 'bg-gradient-to-br from-[#24100A] via-[#170F0C] to-[#1D0D07] border border-[#FF5500]/80 shadow-[0_0_38px_rgba(255,85,0,0.22)] ring-1 ring-[#FF5500]/35'
            : 'bg-gradient-to-br from-[#17110F] via-[#140E0C] to-[#180E0A] border border-[#FF5500]/35 hover:border-[#FF5500]/70 shadow-lg'
        }`}
      >
        {/* Warm radial corner light */}
        <div
          className={`pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full blur-3xl transition-opacity duration-300 ${
            isBuilderActive ? 'bg-[#FF5500]/25 opacity-100' : 'bg-[#FF5500]/15 opacity-55'
          }`}
        />
        <CornerAura idSuffix="builder" />

        <div className="relative z-10">
          {/* Header Row: Icon + Status Pill */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF5500] to-[#FF6A00] text-white flex items-center justify-center shadow-[0_0_20px_rgba(255,85,0,0.45)]">
              <Code size={18} />
            </div>

            <motion.span
              layout
              className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 border ${
                isBuilderActive
                  ? 'bg-[#2C160C] border-[#FF5500]/65 text-orange-100 shadow-[0_0_16px_rgba(255,85,0,0.3)]'
                  : 'bg-[#22140E] border-[#FF5500]/35 text-orange-200/80'
              }`}
            >
              {isBuilderActive ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                  <span>ACTIVE VIEW</span>
                </>
              ) : (
                <>
                  <ArrowLeftRight size={10} className="text-[#FF6A00]" />
                  <span>SWITCH</span>
                </>
              )}
            </motion.span>
          </div>

          {/* Title & Description */}
          <h3 className="text-xl font-black text-white tracking-tight font-sans mb-2">
            The Builder
          </h3>
          <p className="text-xs text-orange-100/75 font-sans leading-relaxed mb-4">
            Engineering robust web applications, scalable backends, and cloud infrastructure.
          </p>

          {/* Checkmark Capabilities */}
          <ul className="space-y-2">
            {BUILDER_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs text-orange-50/90 font-sans">
                <Check size={13} className="text-[#FF6A00] shrink-0 stroke-[2.8]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Interactive Action */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectDimension('builder');
            onViewArchitecture?.();
          }}
          className="relative z-10 mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono font-bold tracking-wider text-[#FF6A00] hover:text-orange-300 transition-colors group/btn w-full text-left"
        >
          <span>VIEW ARCHITECTURE</span>
          <ArrowRight size={14} className="transition-transform group-hover/btn:translate-x-1" />
        </button>
      </motion.div>

      {/* CARD 2: THE RESEARCHER */}
      <motion.div
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.99 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        onClick={() => onSelectDimension('researcher')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectDimension('researcher');
          }
        }}
        className={`about-panel cursor-pointer relative rounded-[28px] p-5 sm:p-6 flex flex-col justify-between overflow-hidden transition-all duration-300 ${
          isResearcherActive
            ? 'bg-gradient-to-br from-[#24100A] via-[#170F0C] to-[#1D0D07] border border-[#FF5500]/80 shadow-[0_0_38px_rgba(255,85,0,0.22)] ring-1 ring-[#FF5500]/35'
            : 'bg-gradient-to-br from-[#17110F] via-[#140E0C] to-[#180E0A] border border-[#FF5500]/35 hover:border-[#FF5500]/70 shadow-lg'
        }`}
      >
        {/* Warm radial corner light */}
        <div
          className={`pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full blur-3xl transition-opacity duration-300 ${
            isResearcherActive ? 'bg-[#FF5500]/25 opacity-100' : 'bg-[#FF5500]/15 opacity-45'
          }`}
        />
        <CornerAura idSuffix="researcher" />

        <div className="relative z-10">
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF5500] to-[#FF6A00] text-white flex items-center justify-center shadow-[0_0_20px_rgba(255,85,0,0.45)]">
              <Cpu size={18} />
            </div>

            <motion.span
              layout
              className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 border ${
                isResearcherActive
                  ? 'bg-[#2C160C] border-[#FF5500]/65 text-orange-100 shadow-[0_0_16px_rgba(255,85,0,0.3)]'
                  : 'bg-[#22140E] border-[#FF5500]/35 text-orange-200/80'
              }`}
            >
              {isResearcherActive ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                  <span>ACTIVE VIEW</span>
                </>
              ) : (
                <>
                  <ArrowLeftRight size={10} className="text-[#FF6A00]" />
                  <span>SWITCH</span>
                </>
              )}
            </motion.span>
          </div>

          <h3 className="text-xl font-black text-white tracking-tight font-sans mb-2">
            The Researcher
          </h3>
          <p className="text-xs text-orange-100/75 font-sans leading-relaxed mb-4">
            Applying deep convolutional networks and Retrieval-Augmented Generation to domain challenges.
          </p>

          <ul className="space-y-2">
            {RESEARCHER_ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-2 text-xs text-orange-50/90 font-sans">
                <Check size={13} className="text-[#FF6A00] shrink-0 stroke-[2.8]" />
                <span>{item}</span>
              </li>
            ))}
            {/* Extended existing research highlights reveal smoothly when Researcher view is selected or kept compact */}
            {isResearcherActive &&
              RESEARCHER_EXTENDED.map((item) => (
                <li key={item} className="flex items-center gap-2 text-xs text-orange-100/85 font-sans">
                  <Check size={13} className="text-[#FF6A00] shrink-0 stroke-[2.8]" />
                  <span>{item}</span>
                </li>
              ))}
          </ul>

          {!isResearcherActive && (
            <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap gap-1.5">
              <span className="text-[10px] font-mono text-orange-200/65">
                Legal RAG • ChromaDB • APSURS &amp; RITSCON
              </span>
            </div>
          )}
        </div>
      </motion.div>

    </div>
  );
};

export default BuilderResearcher;
