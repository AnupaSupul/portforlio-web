import React, { Suspense, useState, useEffect, useRef } from 'react';
import { ArrowRight, ExternalLink, Activity, Database, CheckCircle2, Scan } from 'lucide-react';
import { motion, useInView, animate } from 'framer-motion';
import TiltCard from '../common/TiltCard';
import MagneticButton from '../common/MagneticButton';
import { RevealBlock, SpotlightCard } from '../common/MotionPrimitives';

const CNNVisualization3D = React.lazy(() => import('./research/CNNVisualization3D'));

const checkReducedMotion = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

const ResearchSection = ({ navigateToResearch }) => {
  const [valAcc, setValAcc] = useState(() => (checkReducedMotion() ? 95.27 : 0));
  const [testAcc, setTestAcc] = useState(() => (checkReducedMotion() ? 92.62 : 0));
  const metricsRef = useRef(null);
  const isMetricsInView = useInView(metricsRef, { once: true, amount: 0.25 });

  useEffect(() => {
    if (!isMetricsInView || checkReducedMotion()) return;

    const valControls = animate(0, 95.27, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setValAcc(latest),
    });

    const testControls = animate(0, 92.62, {
      duration: 1.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setTestAcc(latest),
    });

    return () => {
      valControls.stop();
      testControls.stop();
    };
  }, [isMetricsInView]);

  return (
    <section id="research" className="py-20 lg:py-36 bg-[#FAF8F5] text-slate-900 relative overflow-x-clip border-t-2 border-orange-200">
      {/* Radiant ambient orange lighting */}
      <div className="absolute top-1/3 right-10 w-[800px] h-[600px] bg-brand-orange/10 rounded-full blur-[180px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#fed7aa_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-10 relative z-10">

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 gap-4 sm:gap-6">
          <div>
            <RevealBlock y={12} duration={0.45}>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-6 bg-brand-orange rounded-full" />
                <span className="text-xs font-mono font-bold tracking-widest text-brand-orange uppercase">
                  04 / RESEARCH LAB
                </span>
              </div>
            </RevealBlock>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.08] font-sans">
              Rice Leaf <br />
              <span className="text-brand-orange">Disease Detection</span>
            </h2>
          </div>

          <RevealBlock delay={0.14} className="max-w-md text-left md:text-right">
            <p className="text-sm sm:text-base text-slate-700 font-sans font-normal leading-relaxed">
              Undergraduate machine learning research at the <strong className="text-brand-orange font-bold">University of Ruhuna</strong>, evaluating deep convolutional neural networks for agricultural plant pathology.
            </p>
            <MagneticButton
              onClick={navigateToResearch}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-orange text-white text-xs font-mono font-bold shadow-md shadow-brand-orange/30 hover:bg-orange-600 transition-colors"
            >
              <span>EXPLORE FULL RESEARCH LAB</span>
              <ArrowRight size={14} />
            </MagneticButton>
          </RevealBlock>
        </div>

        {/* 0. INTERACTIVE 3D CNN PIPELINE SIMULATION (Three.js + R3F + GSAP) */}
        <RevealBlock delay={0.08} y={24} className="mb-12 sm:mb-14">
          <Suspense
            fallback={
              <div className="w-full h-[460px] rounded-[28px] bg-[#070506] border border-[#FF5500]/40 flex items-center justify-center text-xs font-mono text-orange-200/75">
                Loading Interactive 3D CNN Pipeline...
              </div>
            }
          >
            <CNNVisualization3D />
          </Suspense>
        </RevealBlock>

        {/* 1. SCIENTIFIC SHOWCASE: SPECIMEN ANALYSIS + PROMINENT ORANGE METRICS */}
        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-stretch mb-14">

          {/* LEFT: Specimen Visualizer with Animated Scanner HUD (Col span 5) */}
          <RevealBlock delay={0.05} y={24} className="lg:col-span-5">
            <SpotlightCard className="bg-white rounded-3xl p-4 sm:p-7 border-2 border-orange-200 shadow-md flex flex-col justify-between relative overflow-hidden h-full">
              <div className="border-beam-glow" />
              <div className="relative z-10">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-4">
                  <span className="flex items-center gap-1.5">
                    <Scan size={14} className="text-brand-orange animate-pulse" />
                    <span>PATHOLOGY SPECIMEN</span>
                  </span>
                  <span className="text-brand-orange font-bold text-[11px] sm:text-xs">Helminthosporium oryzae</span>
                </div>

                {/* Specimen Frame with High-Tech Reticle & Continuous Laser Sweep */}
                <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-900 border-2 border-orange-300 mb-4 group shadow-md">
                  <img
                    src="https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&q=80&w=1200"
                    alt="Brown Spot Rice Leaf Specimen"
                    className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute top-2 left-2 px-2.5 py-1 rounded bg-black/70 backdrop-blur-sm border border-brand-orange/40 text-[10px] font-mono text-orange-200 flex items-center gap-1.5 z-10">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>CNN INFERENCE</span>
                  </div>

                  {/* Continuous GPU-accelerated Laser Scan Beam */}
                  <motion.div
                    animate={{ top: ['4%', '94%', '4%'] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#FF5500] to-transparent shadow-[0_0_14px_#FF5500] pointer-events-none z-10"
                  />

                  {/* Pulsing Detection Reticle Box */}
                  <motion.div
                    animate={{
                      boxShadow: [
                        '0 0 18px rgba(255,85,0,0.45)',
                        '0 0 32px rgba(255,106,0,0.8)',
                        '0 0 18px rgba(255,85,0,0.45)',
                      ],
                      scale: [1, 1.02, 1],
                    }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute top-[22%] left-[22%] w-40 sm:w-44 h-28 sm:h-32 border-2 border-brand-orange rounded-xl pointer-events-none z-10"
                  >
                    <span className="absolute -top-3.5 left-2 bg-brand-orange text-white text-[9px] sm:text-[10px] font-mono font-bold px-2 py-0.5 rounded shadow flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                      <span>Brown Spot (Detected)</span>
                    </span>
                    <div className="absolute bottom-2 right-2 text-right">
                      <span className="text-[10px] sm:text-[11px] font-mono font-bold text-orange-200 block">
                        Val Acc: 95.27%
                      </span>
                      <span className="text-[8px] sm:text-[9px] font-mono text-slate-300">
                        VGG19 Architecture
                      </span>
                    </div>
                  </motion.div>
                </div>
              </div>

              <div className="pt-3 border-t border-orange-100 flex items-center justify-between text-[11px] sm:text-xs font-mono text-slate-600 relative z-10">
                <span className="flex items-center gap-1.5 text-emerald-600 font-bold truncate">
                  <CheckCircle2 size={13} className="shrink-0" />
                  <span className="truncate">Brown Spot Foliar Lesion</span>
                </span>
                <span className="text-brand-orange font-bold shrink-0">Agricultural Vision</span>
              </div>
            </SpotlightCard>
          </RevealBlock>

          {/* RIGHT: Prominent Orange Numerical Statements & Methodology (Col span 7) */}
          <RevealBlock delay={0.12} y={24} className="lg:col-span-7">
            <SpotlightCard className="bg-white rounded-3xl p-4 sm:p-10 border-2 border-orange-200 shadow-md flex flex-col justify-between relative overflow-hidden h-full">
              <div className="border-beam-glow" />
              <div className="relative z-10">
                <span className="text-[11px] sm:text-xs font-mono text-brand-orange font-bold uppercase tracking-wider block mb-4">
                  VERIFIED EMPIRICAL RESEARCH RESULTS (BROWN SPOT)
                </span>

                {/* Large Typographic Orange Numerical Statements with Smooth Count-Up */}
                <div ref={metricsRef} className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
                  <motion.div
                    whileHover={{ y: -2 }}
                    className="bg-orange-50 p-4 sm:p-6 rounded-2xl border-2 border-brand-orange shadow-md"
                  >
                    <div className="text-[11px] sm:text-xs font-mono text-brand-orange font-bold uppercase tracking-wider">
                      Validation Accuracy
                    </div>
                    <div className="text-4xl sm:text-6xl font-black text-brand-orange font-mono my-2 tracking-tight">
                      {valAcc.toFixed(2)}%
                    </div>
                    <p className="text-xs text-slate-700 font-sans">
                      Top validation benchmark attained on Brown Spot foliar classification.
                    </p>
                  </motion.div>

                  <motion.div
                    whileHover={{ y: -2 }}
                    className="bg-orange-50/60 p-4 sm:p-6 rounded-2xl border-2 border-orange-200"
                  >
                    <div className="text-[11px] sm:text-xs font-mono text-slate-700 font-bold uppercase tracking-wider">
                      Test Accuracy
                    </div>
                    <div className="text-4xl sm:text-6xl font-black text-slate-900 font-mono my-2 tracking-tight">
                      {testAcc.toFixed(2)}%
                    </div>
                    <p className="text-xs text-slate-700 font-sans">
                      Generalization score on unseen real-world testing samples.
                    </p>
                  </motion.div>
                </div>

                {/* Connected 5-Stage Experimental Pipeline */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Activity size={15} className="text-brand-orange" />
                    <span className="text-[11px] sm:text-xs font-mono text-brand-orange font-bold uppercase tracking-wider">
                      Five-Stage Research Methodology
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-2.5">
                    {[
                      { step: '01', title: 'Data Collection', desc: 'Field imagery' },
                      { step: '02', title: 'Preprocessing', desc: 'Noise filtration' },
                      { step: '03', title: 'Augmentation', desc: 'Dataset balance' },
                      { step: '04', title: 'Model Training', desc: 'VGG19 Transfer' },
                      { step: '05', title: 'Evaluation', desc: '95.27% Conf' }
                    ].map((p, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ delay: 0.06 * idx, duration: 0.38 }}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.96 }}
                        className="bg-[#FAF8F5] rounded-xl p-2.5 sm:p-3 border border-orange-200 text-center hover:border-brand-orange hover:bg-orange-50/50 transition-colors"
                      >
                        <div className="text-xs font-mono font-bold text-brand-orange mb-1">
                          {p.step}
                        </div>
                        <div className="text-[11px] sm:text-xs font-bold text-slate-900 font-sans leading-tight">
                          {p.title}
                        </div>
                        <div className="text-[9px] sm:text-[10px] text-slate-500 font-mono mt-1">
                          {p.desc}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Models Evaluated row */}
              <div className="pt-4 sm:pt-6 mt-4 sm:mt-6 border-t border-orange-100 flex flex-wrap items-center justify-between gap-2.5 text-xs font-mono relative z-10">
                <span className="text-slate-700 font-bold text-[11px] sm:text-xs">MODELS EVALUATED:</span>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  {['VGG19 (Primary - 95.27%)', 'VGG16', 'Custom CNN', 'CNN + SVM'].map((m, idx) => (
                    <span
                      key={idx}
                      className={`px-2.5 sm:px-3 py-1 rounded-lg border text-[10px] sm:text-xs transition-all ${
                        m.includes('Primary')
                          ? 'bg-brand-orange text-white font-bold border-brand-orange shadow-sm sm:scale-105'
                          : 'bg-orange-50 border-orange-200 text-slate-800 hover:border-brand-orange'
                      }`}
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </SpotlightCard>
          </RevealBlock>

        </div>

        {/* 2. PUBLICATIONS & ACADEMIC DISSEMINATION ROW WITH 3D TILT */}
        <div>
          <RevealBlock y={14}>
            <div className="flex items-center gap-2 mb-6">
              <span className="w-2 h-5 bg-brand-orange rounded-full" />
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-sans tracking-tight">
                Peer-Reviewed Publications &amp; Symposia
              </h3>
            </div>
          </RevealBlock>

          <div className="grid md:grid-cols-3 gap-6">

            {/* Publication 1: APSURS 2025 */}
            <RevealBlock delay={0.05} y={20}>
              <TiltCard maxTilt={5} className="h-full">
                <SpotlightCard className="bg-white rounded-3xl p-4 sm:p-7 border-2 border-orange-200 hover:border-brand-orange shadow-md hover:shadow-xl transition-colors relative overflow-hidden flex flex-col justify-between h-full">
                  <div className="border-beam-glow" />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-3 py-1 rounded-full bg-orange-100 text-brand-orange text-xs font-mono font-bold">
                        APSURS 2025
                      </span>
                      <span className="text-xs font-mono text-slate-500 font-semibold">November 2025</span>
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-slate-900 font-sans leading-snug mb-3 group-hover:text-brand-orange transition-colors">
                      Identification of Brown Spot Leaf Disease Using Machine Learning
                    </h4>
                    <p className="text-xs text-slate-600 font-sans leading-relaxed">
                      4th Applied Sciences Undergraduate Research Symposium, Sabaragamuwa University of Sri Lanka.
                    </p>
                  </div>

                  <a
                    href="https://scholar.google.com/scholar?q=Identification+of+Brown+Spot+Leaf+Disease+Machine+Learning+Anupa+Supul"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 pt-4 border-t border-orange-100 flex items-center justify-between text-xs font-mono font-bold text-brand-orange hover:text-slate-900 transition-colors relative z-10"
                  >
                    <span>SEARCH PROCEEDING</span>
                    <ExternalLink size={14} />
                  </a>
                </SpotlightCard>
              </TiltCard>
            </RevealBlock>

            {/* Publication 2: RITSCON 2026 */}
            <RevealBlock delay={0.12} y={20}>
              <TiltCard maxTilt={5} className="h-full">
                <SpotlightCard className="bg-white rounded-3xl p-4 sm:p-7 border-2 border-orange-200 hover:border-brand-orange shadow-md hover:shadow-xl transition-colors relative overflow-hidden flex flex-col justify-between h-full">
                  <div className="border-beam-glow" />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-3 py-1 rounded-full bg-orange-100 text-brand-orange text-xs font-mono font-bold">
                        RITSCON 2026
                      </span>
                      <span className="text-xs font-mono text-slate-500 font-semibold">February 2026</span>
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-slate-900 font-sans leading-snug mb-3 group-hover:text-brand-orange transition-colors">
                      Machine Learning and Deep Learning-Based Approaches for Rice Leaf Disease
                    </h4>
                    <p className="text-xs text-slate-600 font-sans leading-relaxed">
                      Presented &amp; Published Research Paper, Department of Computer Science, University of Ruhuna.
                    </p>
                  </div>

                  <a
                    href="https://scholar.google.com/scholar?q=Rice+Leaf+Disease+Detection+Sri+Lanka+Anupa+Supul"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 pt-4 border-t border-orange-100 flex items-center justify-between text-xs font-mono font-bold text-brand-orange hover:text-slate-900 transition-colors relative z-10"
                  >
                    <span>SEARCH PROCEEDING</span>
                    <ExternalLink size={14} />
                  </a>
                </SpotlightCard>
              </TiltCard>
            </RevealBlock>

            {/* Publication 3: Planned Open Dataset */}
            <RevealBlock delay={0.18} y={20}>
              <TiltCard maxTilt={5} className="h-full">
                <SpotlightCard className="bg-white rounded-3xl p-4 sm:p-7 border-2 border-orange-200 hover:border-brand-orange shadow-md hover:shadow-xl transition-colors relative overflow-hidden flex flex-col justify-between h-full">
                  <div className="border-beam-glow" />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-3 py-1 rounded-full bg-orange-100 text-brand-orange text-xs font-mono font-bold">
                        UPCOMING RELEASE
                      </span>
                      <span className="text-xs font-mono text-slate-500 font-semibold">Planned: Dec 2026</span>
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-slate-900 font-sans leading-snug mb-3 group-hover:text-brand-orange transition-colors">
                      Rice Plant Leaf Disease Image Dataset
                    </h4>
                    <p className="text-xs text-slate-600 font-sans leading-relaxed">
                      Curated multi-condition agricultural field image dataset to be released publicly for open benchmark reproduction.
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-orange-100 flex items-center justify-between text-xs font-mono text-slate-500 relative z-10">
                    <span>OPEN ACADEMIC RELEASE</span>
                    <Database size={14} />
                  </div>
                </SpotlightCard>
              </TiltCard>
            </RevealBlock>

          </div>
        </div>

      </div>
    </section>
  );
};

export default ResearchSection;
