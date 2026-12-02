import React from 'react';
import { GraduationCap, Briefcase } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * Left Column: Portrait + Orbital Neon Halos + Signature + Academic Foundation & BotCalm Internship
 */
const AcademicInternship = () => {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className="about-panel relative h-full rounded-[28px] bg-gradient-to-b from-[#1A100D]/95 via-[#15100F]/98 to-[#1F0C05] border border-[#FF5500]/55 shadow-[0_0_40px_rgba(255,85,0,0.14)] overflow-hidden flex flex-col justify-between group"
    >
      {/* Subtle corner mesh & neon horizon flare */}
      <div className="pointer-events-none absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#FF5500]/16 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-14 -left-10 w-64 h-64 rounded-full bg-[#FF5500]/20 blur-3xl" />

      {/* Bottom corner decorative digital contour waves */}
      <svg
        className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-24 opacity-35"
        viewBox="0 0 360 100"
        fill="none"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="leftWaveGrad" x1="0" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF5500" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#FF7A1A" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#FF5500" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <path d="M0 78 Q 90 45 180 82 T 360 66" stroke="url(#leftWaveGrad)" strokeWidth="1" />
        <path d="M0 86 Q 90 56 180 90 T 360 76" stroke="url(#leftWaveGrad)" strokeWidth="0.9" />
        <path d="M0 94 Q 90 68 180 96 T 360 85" stroke="url(#leftWaveGrad)" strokeWidth="0.8" />
      </svg>

      {/* PORTRAIT STAGE WITH ORBITAL NEON RINGS */}
      <div className="relative pt-4 px-4 flex flex-col items-center overflow-hidden">
        <div className="relative w-full h-[250px] sm:h-[268px] flex items-end justify-center overflow-hidden">
          {/* Warm orange backlight halo behind shoulders */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-52 h-52 rounded-full bg-[#FF5500]/22 blur-2xl pointer-events-none" />

          {/* Illuminated Orbital Circular Rings behind portrait */}
          <svg
            className="pointer-events-none absolute inset-0 w-full h-full"
            viewBox="0 0 300 270"
            fill="none"
          >
            <defs>
              <linearGradient id="portraitRing1" x1="20" y1="60" x2="280" y2="210" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FF7A1A" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#FF5500" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#FF6A00" stopOpacity="0.85" />
              </linearGradient>
              <linearGradient id="portraitRing2" x1="270" y1="80" x2="30" y2="220" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FF8A33" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#FF5500" stopOpacity="0.12" />
              </linearGradient>
            </defs>

            {/* Dotted ambient arc matrix */}
            <circle
              cx="150"
              cy="148"
              r="98"
              stroke="rgba(255,106,0,0.22)"
              strokeWidth="1"
              strokeDasharray="2 7"
            />

            {/* Primary glowing tilted orange orbital ellipse behind portrait */}
            <motion.ellipse
              cx="150"
              cy="154"
              rx="116"
              ry="46"
              transform="rotate(-24 150 154)"
              stroke="url(#portraitRing1)"
              strokeWidth="2.4"
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.ellipse
              cx="152"
              cy="158"
              rx="92"
              ry="34"
              transform="rotate(14 152 158)"
              stroke="url(#portraitRing2)"
              strokeWidth="1.4"
              animate={{ opacity: [0.45, 0.85, 0.45] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
            />
          </svg>

          {/* Existing Blazer Portrait Asset */}
          <img
            src="/hero-blazer.png"
            alt="Anupa Supul"
            className="relative z-10 h-[242px] sm:h-[260px] w-auto object-contain object-top drop-shadow-[0_12px_28px_rgba(0,0,0,0.85)] select-none"
          />

          {/* Smooth dark vignette melt at bottom of jacket */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#15100F] via-[#15100F]/80 to-transparent z-20" />

          {/* Handwritten Calligraphic Signature overlay */}
          <div className="pointer-events-none absolute right-4 bottom-2.5 z-30 flex flex-col items-end select-none">
            <motion.span
              initial={{ opacity: 0, x: 8 }}
              whileInView={{ opacity: 0.92, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              style={{ fontFamily: "'Segoe Script', 'Brush Script MT', 'Snell Roundhand', Georgia, serif" }}
              className="text-base sm:text-lg italic font-normal text-white/90 tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] leading-none"
            >
              Anupa Supul
            </motion.span>
            <svg className="w-24 h-2.5 text-[#FF7A1A]/85 -mt-0.5" viewBox="0 0 120 12" fill="none">
              <motion.path
                d="M6 8 C 38 3, 78 2, 114 7"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                whileInView={{ pathLength: 1, opacity: 0.85 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
              />
            </svg>
          </div>
        </div>
      </div>

      {/* CREDENTIALS STACK: ACADEMIC FOUNDATION & INDUSTRY INTERNSHIP */}
      <div className="relative z-20 px-5 sm:px-6 pb-5 pt-2 flex flex-col gap-4">

        {/* Section 1: Academic Foundation */}
        <div>
          <span className="text-[10px] font-mono font-bold tracking-[0.16em] text-[#FF6A00] uppercase block mb-2.5">
            ACADEMIC FOUNDATION
          </span>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF5500] to-[#FF7A1A] text-white flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(255,85,0,0.5)] ring-2 ring-[#FF5500]/30 group-hover:scale-105 transition-transform">
              <GraduationCap size={18} />
            </div>
            <div className="min-w-0">
              <h3 className="text-[14px] font-bold text-white leading-snug tracking-tight font-sans">
                Computer Science Undergraduate
              </h3>
              <p className="text-xs text-orange-100/80 mt-0.5 font-normal">
                University of Ruhuna, Sri Lanka
              </p>
              <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-[#3A190A] border border-[#FF5500]/40 text-[10px] font-mono font-bold text-[#FF8A33]">
                2023 – Present
              </span>
            </div>
          </div>
        </div>

        {/* Hairline Gradient Divider */}
        <div className="h-px w-full bg-gradient-to-r from-[#FF5500]/45 via-[#FF5500]/20 to-transparent" />

        {/* Section 2: Industry Internship */}
        <div>
          <span className="text-[10px] font-mono font-bold tracking-[0.16em] text-[#FF6A00] uppercase block mb-2.5">
            INDUSTRY INTERNSHIP
          </span>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF5500] to-[#FF7A1A] text-white flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(255,85,0,0.5)] ring-2 ring-[#FF5500]/30 group-hover:scale-105 transition-transform">
              <Briefcase size={18} />
            </div>
            <div className="min-w-0">
              <h3 className="text-[14px] font-bold text-white leading-snug tracking-tight font-sans">
                Intern Software Engineer
              </h3>
              <p className="text-xs text-orange-100/85 font-semibold mt-0.5">
                BotCalm
              </p>
              <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-[#3A190A] border border-[#FF5500]/40 text-[10px] font-mono font-bold text-[#FF8A33]">
                Apr 2026 – Oct 2026
              </span>
            </div>
          </div>
        </div>

        {/* Subtle Core Focus Footnote */}
        <div className="pt-3 border-t border-white/10">
          <span className="text-[9px] font-mono font-bold tracking-[0.15em] text-[#FF6A00]/80 uppercase block mb-1">
            CORE FOCUS
          </span>
          <p className="text-[11px] text-orange-100/70 leading-relaxed font-sans">
            Full-Stack Systems • Backend APIs • Deep Learning Vision • Cloud
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default AcademicInternship;
