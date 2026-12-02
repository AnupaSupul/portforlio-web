import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowUpRight,
  ExternalLink,
  Activity,
  Database,
  FileText,
  BarChart3,
  Layers,
  Cpu,
  SlidersHorizontal,
  Award,
} from 'lucide-react';
import { motion, useInView, animate } from 'framer-motion';
import MagneticButton from '../common/MagneticButton';
import { RevealBlock, SpotlightCard } from '../common/MotionPrimitives';
import CNNVisualization3D from './research/CNNVisualization3D';
import { createHeroSpecimenDataUrls } from './research/cnnTextures';

const checkReducedMotion = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

const METHODOLOGY_STEPS = [
  { num: '01', title: 'Data Collection', sub: 'Field imagery', icon: Database },
  { num: '02', title: 'Preprocessing', sub: 'Normalization', icon: SlidersHorizontal },
  { num: '03', title: 'Augmentation', sub: 'Dataset balance', icon: Layers },
  { num: '04', title: 'Model Training', sub: 'VGG19 Transfer', icon: Cpu },
  { num: '05', title: 'Evaluation', sub: '95.27% Val', icon: Award },
];

const BENCHMARK_MODELS = [
  { name: 'VGG19 (Primary)', score: '95.27%', isPrimary: true },
  { name: 'VGG16', score: '93.80%', isPrimary: false },
  { name: 'Custom CNN', score: '89.40%', isPrimary: false },
  { name: 'CNN + SVM', score: '91.10%', isPrimary: false },
];

const ResearchSection = ({ navigateToResearch }) => {
  const [valAcc, setValAcc] = useState(() => (checkReducedMotion() ? 95.27 : 0));
  const [testAcc, setTestAcc] = useState(() => (checkReducedMotion() ? 92.62 : 0));
  const metricsRef = useRef(null);
  const isMetricsInView = useInView(metricsRef, { once: true, amount: 0.25 });

  // High-DPI offline-safe specimen blade & Brown Spot macro lesion zoom inset
  const specimenAssets = useMemo(() => {
    if (typeof document === 'undefined') return { bannerUrl: '', zoomUrl: '' };
    return createHeroSpecimenDataUrls();
  }, []);

  useEffect(() => {
    if (!isMetricsInView || checkReducedMotion()) return;

    const valControls = animate(0, 95.27, {
      duration: 1.5,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setValAcc(latest),
    });

    const testControls = animate(0, 92.62, {
      duration: 1.5,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setTestAcc(latest),
    });

    return () => {
      valControls.stop();
      testControls.stop();
    };
  }, [isMetricsInView]);

  const scrollToPublications = () => {
    const el = document.getElementById('research-publications');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Circle SVG circumference helper (r = 40 -> C ≈ 251.33)
  const C = 2 * Math.PI * 40;
  const valOffset = C * (1 - valAcc / 100);
  const testOffset = C * (1 - testAcc / 100);
  const splitOffset = C * (1 - 0.7);

  return (
    <section
      id="research"
      className="py-16 sm:py-24 lg:py-28 bg-[#0B0706] text-white relative overflow-x-clip border-t border-[#FF5500]/25"
    >
      {/* Subtle atmospheric dark-orange radiance matching research showcase aesthetics */}
      <div className="pointer-events-none absolute -top-24 -left-32 w-[520px] h-[520px] rounded-full bg-[#FF5500]/16 blur-[160px]" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[560px] rounded-full bg-[#24100A]/75 blur-[180px]" />
      <div className="pointer-events-none absolute -bottom-24 right-0 w-[440px] h-[440px] rounded-full bg-[#FF5500]/12 blur-[150px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">

        {/* =========================================================================
            TOP HERO STAGE: TITLE + ACTIONS ON LEFT, MACRO BROWN SPOT BLADE ON RIGHT
           ========================================================================= */}
        <div className="relative rounded-[28px] bg-gradient-to-br from-[#140B09] via-[#0D0807] to-[#120A08] border border-[#FF5500]/30 overflow-hidden mb-6 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
          {/* Top-right macro specimen blade image seamlessly melted into dark background */}
          {specimenAssets.bannerUrl && (
            <div className="relative lg:absolute lg:inset-y-0 lg:right-0 lg:w-[62%] h-56 sm:h-72 lg:h-auto overflow-hidden">
              <img
                src={specimenAssets.bannerUrl}
                alt="Oryza sativa Rice Leaf showing Brown Spot (Helminthosporium oryzae) lesions"
                className="w-full h-full object-cover object-center"
              />
              {/* Seamless left vignette mask on desktop & bottom fade on mobile */}
              <div className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#0D0807] via-[#0D0807]/55 to-transparent" />
              <div className="lg:hidden absolute inset-0 bg-gradient-to-t from-[#0D0807] via-transparent to-transparent" />

              {/* Orbital Target Rings & Zoomed Lesion Macro Callout Card */}
              <div className="hidden sm:flex items-center gap-3 absolute top-1/2 -translate-y-1/2 right-5 lg:right-10 z-10">
                <div className="w-24 h-24 rounded-full border border-[#FF7A1A]/45 flex items-center justify-center relative">
                  <div className="w-12 h-12 rounded-full border border-dashed border-[#FF7A1A]/75" />
                  <div className="hidden lg:block w-14 h-px bg-[#FF7A1A]/70 absolute left-full top-1/2" />
                </div>

                <div className="flex items-center gap-3 bg-[#120B08]/90 backdrop-blur-md border border-[#FF5500]/65 rounded-2xl p-2 pr-4 shadow-[0_0_32px_rgba(255,85,0,0.28)]">
                  {specimenAssets.zoomUrl && (
                    <img
                      src={specimenAssets.zoomUrl}
                      alt="Magnified Brown Spot fungal lesion"
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-[#FF6A00]/60 shrink-0"
                    />
                  )}
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-white leading-tight font-sans">
                      Brown Spot Disease
                    </div>
                    <div className="text-[11px] italic text-orange-200/80 font-sans mt-0.5">
                      Helminthosporium oryzae
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Left Hero Typography & Actions */}
          <div className="relative z-10 p-6 sm:p-10 lg:p-12 lg:max-w-[54%]">
            <RevealBlock y={12} duration={0.45}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-[11px] font-mono font-bold tracking-[0.22em] text-[#FF6A00] uppercase">
                  04 / RESEARCH
                </span>
                <span className="w-16 h-px bg-gradient-to-r from-[#FF6A00]/75 to-transparent" />
              </div>
            </RevealBlock>

            <h2 className="text-3xl sm:text-5xl lg:text-[54px] font-black text-white tracking-tight leading-[1.06] font-sans">
              Rice Leaf <br />
              Disease <span className="text-[#FF6A00]">Detection</span>
            </h2>

            <RevealBlock delay={0.12}>
              <p className="text-xs sm:text-base text-orange-100/75 font-sans mt-4 leading-relaxed max-w-lg">
                Undergraduate machine learning research at the{' '}
                <strong className="text-[#FF7A1A] font-semibold">University of Ruhuna</strong>, evaluating deep convolutional neural networks for agricultural plant pathology.
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-6">
                <MagneticButton
                  onClick={navigateToResearch}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF5500] to-[#FF6A00] text-white text-xs font-mono font-bold shadow-[0_0_24px_rgba(255,85,0,0.4)] hover:brightness-110 transition-all"
                >
                  <span>Explore Full Research Lab</span>
                  <ArrowUpRight size={15} />
                </MagneticButton>

                <button
                  type="button"
                  onClick={scrollToPublications}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1C120E]/90 border border-[#FF5500]/45 text-orange-100 text-xs font-mono font-semibold hover:border-[#FF6A00] hover:text-white transition-colors"
                >
                  <FileText size={14} className="text-[#FF7A1A]" />
                  <span>View Research Paper</span>
                </button>
              </div>
            </RevealBlock>
          </div>
        </div>

        {/* =========================================================================
            ROW 2: VERIFIED RESEARCH RESULTS RINGS + 5-STAGE METHODOLOGY PLINTHS
           ========================================================================= */}
        <div ref={metricsRef} className="grid lg:grid-cols-12 gap-5 mb-5">

          {/* LEFT (5 cols): Research Results Circular Gauges */}
          <RevealBlock delay={0.05} y={18} className="lg:col-span-5 min-w-0">
            <SpotlightCard className="h-full rounded-[24px] bg-gradient-to-b from-[#170F0C] to-[#110B09] border border-[#FF5500]/35 p-5 sm:p-6 relative overflow-hidden flex flex-col justify-between">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-5">
                  <BarChart3 size={15} className="text-[#FF6A00]" />
                  <span className="text-[11px] font-mono font-bold tracking-[0.16em] text-orange-100 uppercase">
                    RESEARCH RESULTS
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-4 items-center">
                  {/* Gauge 1: Validation Accuracy */}
                  <div className="flex flex-col items-center text-center">
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
                        <circle cx="48" cy="48" r="40" stroke="rgba(255,85,0,0.16)" strokeWidth="6" fill="none" />
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          stroke="#FF6A00"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={C}
                          strokeDashoffset={valOffset}
                          fill="none"
                        />
                      </svg>
                      <span className="absolute text-sm sm:text-lg font-black font-mono text-white">
                        {valAcc.toFixed(2)}%
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-xs font-sans text-orange-100/80 mt-2 leading-tight">
                      Validation <br /> Accuracy
                    </span>
                  </div>

                  {/* Gauge 2: Test Accuracy */}
                  <div className="flex flex-col items-center text-center">
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
                        <circle cx="48" cy="48" r="40" stroke="rgba(255,158,94,0.14)" strokeWidth="6" fill="none" />
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          stroke="#FF9E5E"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={C}
                          strokeDashoffset={testOffset}
                          fill="none"
                        />
                      </svg>
                      <span className="absolute text-sm sm:text-lg font-black font-mono text-white">
                        {testAcc.toFixed(2)}%
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-xs font-sans text-orange-100/80 mt-2 leading-tight">
                      Test <br /> Accuracy
                    </span>
                  </div>

                  {/* Gauge 3: Dataset Split (Verified Factual Metric) */}
                  <div className="flex flex-col items-center text-center">
                    <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
                        <circle cx="48" cy="48" r="40" stroke="rgba(255,122,26,0.15)" strokeWidth="6" fill="none" />
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          stroke="#FB923C"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={C}
                          strokeDashoffset={splitOffset}
                          fill="none"
                        />
                      </svg>
                      <span className="absolute text-xs sm:text-sm font-black font-mono text-orange-100">
                        70/20/10
                      </span>
                    </div>
                    <span className="text-[10px] sm:text-xs font-sans text-orange-100/80 mt-2 leading-tight">
                      Train / Val <br /> / Test Split
                    </span>
                  </div>
                </div>
              </div>

              {/* Subtle bottom orange wave graphic */}
              <svg className="pointer-events-none mt-3 w-full h-7 opacity-40" viewBox="0 0 400 28" fill="none" preserveAspectRatio="none">
                <path d="M0 22 Q 100 4 200 20 T 400 14" stroke="#FF6A00" strokeWidth="1.2" />
                <path d="M0 26 Q 110 10 210 24 T 400 18" stroke="#FF5500" strokeWidth="0.9" strokeOpacity="0.6" />
              </svg>
            </SpotlightCard>
          </RevealBlock>

          {/* RIGHT (7 cols): Five-Stage Research Methodology */}
          <RevealBlock delay={0.1} y={18} className="lg:col-span-7 min-w-0">
            <SpotlightCard className="h-full rounded-[24px] bg-gradient-to-b from-[#170F0C] to-[#110B09] border border-[#FF5500]/35 p-5 sm:p-6 relative overflow-hidden flex flex-col justify-between">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-5">
                  <Activity size={15} className="text-[#FF6A00]" />
                  <span className="text-[11px] font-mono font-bold tracking-[0.16em] text-orange-100 uppercase">
                    FIVE-STAGE RESEARCH METHODOLOGY
                  </span>
                </div>

                {/* Connected Plinth Nodes */}
                <div className="relative">
                  {/* Horizontal connector trace behind nodes on desktop */}
                  <div className="hidden sm:block absolute left-10 right-10 bottom-3 h-px bg-gradient-to-r from-[#FF5500]/30 via-[#FF6A00]/80 to-[#FF5500]/30 pointer-events-none" />

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {METHODOLOGY_STEPS.map((step, idx) => {
                      const Icon = step.icon;
                      return (
                        <motion.div
                          key={step.num}
                          whileHover={{ y: -3 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                          className={`rounded-2xl bg-[#1D120E]/90 border border-[#FF5500]/35 hover:border-[#FF6A00] p-3 text-center flex flex-col items-center justify-between relative overflow-hidden transition-colors ${
                            idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-[#2B160D] border border-[#FF5500]/45 flex items-center justify-center text-[#FF7A1A] mb-2">
                            <Icon size={15} />
                          </div>
                          <div>
                            <div className="text-[11px] font-mono font-bold text-[#FF7A1A]">{step.num}</div>
                            <div className="text-xs font-bold text-white leading-tight mt-0.5">{step.title}</div>
                            <div className="text-[10px] text-orange-100/65 font-mono mt-0.5">{step.sub}</div>
                          </div>
                          {/* Bottom glowing plinth dot */}
                          <div className="mt-2.5 w-8 h-1 rounded-full bg-gradient-to-r from-transparent via-[#FF6A00] to-transparent" />
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-orange-200/75">
                <span>AGRICULTURAL PLANT PATHOLOGY</span>
                <span className="text-[#FF7A1A] font-bold">BROWN SPOT LESION PIPELINE</span>
              </div>
            </SpotlightCard>
          </RevealBlock>
        </div>

        {/* =========================================================================
            ROW 3: REAL-TIME 3D CNN PIPELINE (LEFT 9 COLS) + MODELS EVALUATED (RIGHT 3 COLS)
           ========================================================================= */}
        <div className="grid lg:grid-cols-12 gap-5 mb-12 items-stretch">
          <RevealBlock delay={0.08} y={20} className="lg:col-span-9 min-w-0">
            <CNNVisualization3D embedded={true} />
          </RevealBlock>

          <RevealBlock delay={0.14} y={20} className="lg:col-span-3 min-w-0">
            <SpotlightCard className="h-full rounded-2xl bg-gradient-to-b from-[#170F0C] to-[#110B09] border border-[#FF5500]/35 p-5 flex flex-col justify-between relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <Layers size={15} className="text-[#FF6A00]" />
                  <span className="text-[11px] font-mono font-bold tracking-[0.16em] text-orange-100 uppercase">
                    MODELS EVALUATED
                  </span>
                </div>

                <div className="space-y-2.5">
                  {BENCHMARK_MODELS.map((model) => (
                    <div
                      key={model.name}
                      className={`rounded-xl px-3.5 py-3 border flex items-center justify-between gap-2 transition-colors ${
                        model.isPrimary
                          ? 'bg-[#29130A] border-[#FF6A00] shadow-[0_0_24px_rgba(255,85,0,0.22)]'
                          : 'bg-[#150E0B] border-white/10 hover:border-[#FF5500]/45'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                            model.isPrimary
                              ? 'bg-[#FF6A00] ring-4 ring-[#FF5500]/25'
                              : 'border border-slate-500'
                          }`}
                        />
                        <span className={`text-xs font-sans truncate ${model.isPrimary ? 'font-bold text-white' : 'text-slate-300'}`}>
                          {model.name}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-md shrink-0 ${
                          model.isPrimary
                            ? 'bg-[#FF5500] text-white'
                            : 'bg-white/5 text-orange-200/80'
                        }`}
                      >
                        {model.score}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-white/10 text-[10px] font-mono text-orange-200/70 flex items-center justify-between relative z-10">
                <span>PRIMARY BENCHMARK</span>
                <span className="text-[#FF7A1A] font-bold">VGG19 TRANSFER</span>
              </div>
            </SpotlightCard>
          </RevealBlock>
        </div>

        {/* =========================================================================
            ROW 4: PEER-REVIEWED PUBLICATIONS & SYMPOSIA (ALL FACTUAL ENTRIES PRESERVED)
           ========================================================================= */}
        <div id="research-publications">
          <RevealBlock y={14}>
            <div className="flex items-center gap-2.5 mb-5">
              <span className="w-2 h-5 bg-[#FF5500] rounded-full" />
              <h3 className="text-xl sm:text-2xl font-black text-white font-sans tracking-tight">
                Peer-Reviewed Publications &amp; Symposia
              </h3>
            </div>
          </RevealBlock>

          <div className="grid md:grid-cols-3 gap-5">
            {/* Publication 1: APSURS 2025 */}
            <RevealBlock delay={0.05} y={18}>
              <SpotlightCard className="bg-[#150E0B] rounded-2xl p-5 sm:p-6 border border-[#FF5500]/30 hover:border-[#FF6A00] transition-colors relative overflow-hidden flex flex-col justify-between h-full">
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full bg-[#FF5500]/15 border border-[#FF5500]/40 text-[#FF7A1A] text-xs font-mono font-bold">
                      APSURS 2025
                    </span>
                    <span className="text-xs font-mono text-slate-400 font-semibold">November 2025</span>
                  </div>

                  <h4 className="text-base font-bold text-white font-sans leading-snug mb-2.5">
                    Identification of Brown Spot Leaf Disease Using Machine Learning
                  </h4>
                  <p className="text-xs text-slate-300/80 font-sans leading-relaxed">
                    4th Applied Sciences Undergraduate Research Symposium, Sabaragamuwa University of Sri Lanka.
                  </p>
                </div>

                <a
                  href="https://scholar.google.com/scholar?q=Identification+of+Brown+Spot+Leaf+Disease+Machine+Learning+Anupa+Supul"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between text-xs font-mono font-bold text-[#FF7A1A] hover:text-white transition-colors relative z-10"
                >
                  <span>SEARCH PROCEEDING</span>
                  <ExternalLink size={14} />
                </a>
              </SpotlightCard>
            </RevealBlock>

            {/* Publication 2: RITSCON 2026 */}
            <RevealBlock delay={0.1} y={18}>
              <SpotlightCard className="bg-[#150E0B] rounded-2xl p-5 sm:p-6 border border-[#FF5500]/30 hover:border-[#FF6A00] transition-colors relative overflow-hidden flex flex-col justify-between h-full">
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full bg-[#FF5500]/15 border border-[#FF5500]/40 text-[#FF7A1A] text-xs font-mono font-bold">
                      RITSCON 2026
                    </span>
                    <span className="text-xs font-mono text-slate-400 font-semibold">February 2026</span>
                  </div>

                  <h4 className="text-base font-bold text-white font-sans leading-snug mb-2.5">
                    Machine Learning and Deep Learning-Based Approaches for Rice Leaf Disease
                  </h4>
                  <p className="text-xs text-slate-300/80 font-sans leading-relaxed">
                    Presented &amp; Published Research Paper, Department of Computer Science, University of Ruhuna.
                  </p>
                </div>

                <a
                  href="https://scholar.google.com/scholar?q=Rice+Leaf+Disease+Detection+Sri+Lanka+Anupa+Supul"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between text-xs font-mono font-bold text-[#FF7A1A] hover:text-white transition-colors relative z-10"
                >
                  <span>SEARCH PROCEEDING</span>
                  <ExternalLink size={14} />
                </a>
              </SpotlightCard>
            </RevealBlock>

            {/* Publication 3: Upcoming Dataset */}
            <RevealBlock delay={0.15} y={18}>
              <SpotlightCard className="bg-[#150E0B] rounded-2xl p-5 sm:p-6 border border-[#FF5500]/30 hover:border-[#FF6A00] transition-colors relative overflow-hidden flex flex-col justify-between h-full">
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full bg-[#FF5500]/15 border border-[#FF5500]/40 text-[#FF7A1A] text-xs font-mono font-bold">
                      UPCOMING RELEASE
                    </span>
                    <span className="text-xs font-mono text-slate-400 font-semibold">Planned: Dec 2026</span>
                  </div>

                  <h4 className="text-base font-bold text-white font-sans leading-snug mb-2.5">
                    Rice Plant Leaf Disease Image Dataset
                  </h4>
                  <p className="text-xs text-slate-300/80 font-sans leading-relaxed">
                    Curated multi-condition agricultural field image dataset to be released publicly for open benchmark reproduction.
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400 relative z-10">
                  <span>OPEN ACADEMIC RELEASE</span>
                  <Database size={14} />
                </div>
              </SpotlightCard>
            </RevealBlock>
          </div>
        </div>

      </div>
    </section>
  );
};

export default ResearchSection;
