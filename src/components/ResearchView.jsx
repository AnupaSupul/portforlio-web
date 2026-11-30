import React from 'react';
import { Microscope, ArrowLeft, ExternalLink, GitBranch, CheckCircle2, Layers, BarChart3, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { researchData } from '../data/researchData';
import ResearchCarousel from './ResearchCarousel';
import { RevealText, RevealBlock, SpotlightCard } from './common/MotionPrimitives';
import MagneticButton from './common/MagneticButton';

const ResearchView = ({ navigateToMain }) => {

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="pt-24 min-h-screen bg-[#070A10] text-slate-300 font-sans relative overflow-x-clip selection:bg-brand-orange selection:text-white"
    >

      {/* Atmospheric Background Lighting */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-brand-orange/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-1/4 left-10 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[150px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:48px_48px] opacity-40" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-10 relative z-10">

        {/* Back navigation bar */}
        <div className="py-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 mb-12">
          <MagneticButton
            onClick={navigateToMain}
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white/5 hover:bg-brand-orange hover:text-white border border-white/10 text-xs font-mono font-bold tracking-wider text-slate-300 transition-colors duration-200"
          >
            <ArrowLeft size={16} />
            <span>RETURN TO MAIN PORTFOLIO</span>
          </MagneticButton>

          <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3.5 py-1.5 rounded-full border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>ACTIVE RESEARCH PIPELINE</span>
          </div>
        </div>

        {/* Lab Hero */}
        <div className="max-w-4xl mb-20">
          <RevealBlock y={12} duration={0.4}>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-brand-orange uppercase mb-4">
              <Microscope size={16} />
              <span>ACADEMIC RESEARCH LAB</span>
            </div>
          </RevealBlock>
          <h1 className="font-display font-black text-4xl sm:text-7xl lg:text-8xl text-white uppercase tracking-tight leading-[1.02] mb-6">
            <RevealText>Deep Learning for</RevealText>
            <RevealText delay={0.1}>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-orange via-amber-300 to-orange-500 italic drop-shadow-[0_4px_24px_rgba(255,85,0,0.3)]">
                Plant Pathology.
              </span>
            </RevealText>
          </h1>
          <RevealBlock delay={0.16}>
            <p className="font-sans text-base sm:text-xl text-slate-400 leading-relaxed font-light max-w-3xl">
              Undergraduate machine learning research at the University of Ruhuna, applying deep convolutional neural networks and transfer learning architectures to identify foliar diseases in Sri Lankan rice crops.
            </p>
          </RevealBlock>

          <RevealBlock delay={0.22} className="grid sm:grid-cols-3 gap-6 mt-12 pt-8 border-t border-white/10">
            <div>
              <div className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-1">Affiliation</div>
              <div className="text-white font-sans font-bold text-base">University of Ruhuna</div>
              <div className="text-xs text-slate-400">Department of Computer Science</div>
            </div>
            <div>
              <div className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-1">Target Crop Pathology</div>
              <div className="text-white font-sans font-bold text-base">Oryza sativa (Rice)</div>
              <div className="text-xs text-slate-400">Brown Spot, Leaf Blast, Bacterial Blight</div>
            </div>
            <div>
              <div className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-1">Top Model Accuracy</div>
              <div className="text-brand-orange font-mono font-bold text-2xl">95.27% <span className="text-xs text-slate-400 font-sans font-normal">Val</span></div>
              <div className="text-xs text-emerald-400 font-mono">92.62% Test Accuracy</div>
            </div>
          </RevealBlock>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-24">
          {researchData.metrics.map((m, idx) => (
            <RevealBlock key={idx} delay={idx * 0.06} y={20}>
              <SpotlightCard
                spotlightColor="rgba(255, 85, 0, 0.16)"
                className="bg-slate-900/80 backdrop-blur-md rounded-3xl p-5 sm:p-7 border border-white/10 relative overflow-hidden h-full"
              >
                <div className="text-xs font-mono uppercase text-brand-orange tracking-wider mb-2 relative z-10">
                  {m.label}
                </div>
                <div className="font-display font-bold text-3xl sm:text-5xl text-white mb-2 tracking-tight relative z-10">
                  {m.value}{m.unit}
                </div>
                <p className="font-sans text-xs sm:text-sm text-slate-400 font-light relative z-10">
                  {m.caption}
                </p>
              </SpotlightCard>
            </RevealBlock>
          ))}
        </div>

        {/* Systematic 4-Stage Methodology */}
        <div className="mb-28">
          <RevealBlock y={14} className="mb-12">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-brand-orange uppercase mb-2">
              <GitBranch size={14} />
              <span>SYSTEMATIC WORKFLOW</span>
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white uppercase tracking-tight">
              Four-Stage Research Pipeline
            </h2>
            <p className="font-sans text-slate-400 text-sm sm:text-base mt-2 font-light">
              From field data acquisition across diverse agro-ecological zones to model evaluation and inference optimization.
            </p>
          </RevealBlock>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {researchData.pipeline.map((item, idx) => (
              <RevealBlock key={idx} delay={idx * 0.07} y={22}>
                <SpotlightCard
                  enableTapScale={true}
                  className="bg-slate-900/60 rounded-3xl p-6 sm:p-7 border border-white/10 hover:border-brand-orange/40 transition-colors flex flex-col justify-between h-full"
                >
                  <div className="relative z-10">
                    <div className="font-mono text-3xl font-extrabold text-brand-orange/40 group-hover:text-brand-orange transition-colors mb-4">
                      {item.step}
                    </div>
                    <h3 className="font-display font-bold text-xl text-white mb-3">
                      {item.title}
                    </h3>
                    <p className="font-sans text-xs sm:text-sm text-slate-400 font-light leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/5 flex items-center gap-2 text-xs font-mono text-slate-500 relative z-10">
                    <CheckCircle2 size={13} className="text-emerald-400" />
                    <span>Validated Protocol</span>
                  </div>
                </SpotlightCard>
              </RevealBlock>
            ))}
          </div>
        </div>

        {/* Benchmark Matrix */}
        <RevealBlock y={22} className="mb-28 bg-slate-900/70 rounded-3xl p-5 sm:p-10 border border-white/10 backdrop-blur-md">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-brand-orange uppercase mb-2">
                <BarChart3 size={14} />
                <span>EMPIRICAL BENCHMARKS</span>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-white uppercase tracking-tight">
                Model Architecture Comparison
              </h2>
            </div>
            <div className="text-xs font-mono text-slate-400">
              Evaluated on identical 70/20/10 split
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-sans text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs font-mono text-slate-400 uppercase tracking-wider">
                  <th className="py-4 px-4">Architecture</th>
                  <th className="py-4 px-4">Validation Acc</th>
                  <th className="py-4 px-4">Test Acc</th>
                  <th className="py-4 px-4">Parameters</th>
                  <th className="py-4 px-4">Classification Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {researchData.benchmarks.map((b, idx) => (
                  <tr
                    key={idx}
                    className={`hover:bg-white/5 transition-colors ${
                      b.model.includes('Selected') ? 'bg-brand-orange/10 font-bold' : ''
                    }`}
                  >
                    <td className="py-4 px-4 text-white font-mono flex items-center gap-2">
                      {b.model.includes('Selected') && <span className="w-2 h-2 rounded-full bg-brand-orange shrink-0" />}
                      <span>{b.model}</span>
                    </td>
                    <td className="py-4 px-4 text-brand-orange font-mono font-bold">{b.valAcc}</td>
                    <td className="py-4 px-4 text-slate-300 font-mono">{b.testAcc}</td>
                    <td className="py-4 px-4 text-slate-400 font-mono">{b.params}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-mono whitespace-nowrap ${
                        b.model.includes('Selected')
                          ? 'bg-brand-orange/20 text-brand-orange border border-brand-orange/30 font-bold'
                          : 'bg-white/5 text-slate-400 border border-white/10'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </RevealBlock>

        {/* Field Imagery Visualizer */}
        <div className="mb-28">
          <RevealBlock y={14} className="mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-brand-orange uppercase mb-2">
              <Layers size={14} />
              <span>DATASET SAMPLES</span>
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white uppercase tracking-tight">
              Field Specimen Visualizer
            </h2>
          </RevealBlock>

          <RevealBlock y={20}>
            <ResearchCarousel
              items={[
                {
                  image: 'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?auto=format&fit=crop&q=80&w=2072',
                  title: 'Rice Leaf Brown Spot Pathology',
                  description: 'Field specimens exhibiting characteristic Helminthosporium oryzae lesions collected under direct natural sunlight.'
                },
                {
                  image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=2065&auto=format&fit=crop',
                  title: 'Multi-Spectral Feature Extraction',
                  description: 'Feature maps generated across intermediate convolutional blocks isolating leaf venation from necrosis.'
                },
                {
                  image: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&q=80&w=2070',
                  title: 'VGG19 Deep Feature Space',
                  description: 'Dense 16-convolutional layer pipeline feeding fully connected classification layers with softmax output.'
                }
              ]}
            />
          </RevealBlock>
        </div>

        {/* Peer-Reviewed Publications & Symposia */}
        <div className="mb-28">
          <RevealBlock y={14} className="mb-12">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold tracking-widest text-brand-orange uppercase mb-2">
              <BookOpen size={14} />
              <span>ACADEMIC DISSEMINATION</span>
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-white uppercase tracking-tight">
              Publications &amp; Symposium Proceedings
            </h2>
            <p className="font-sans text-slate-400 text-sm sm:text-base mt-2 font-light">
              Peer-reviewed papers and conference presentations validating this methodology.
            </p>
          </RevealBlock>

          <div className="grid md:grid-cols-2 gap-8">
            {researchData.publications.map((pub, idx) => (
              <RevealBlock key={idx} delay={idx * 0.08} y={20}>
                <SpotlightCard
                  spotlightColor="rgba(255, 85, 0, 0.14)"
                  className="bg-slate-900/80 rounded-3xl p-6 sm:p-8 border border-white/10 hover:border-brand-orange/40 transition-colors flex flex-col justify-between h-full"
                >
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-3 py-1 rounded-full bg-brand-orange/15 text-brand-orange text-xs font-mono font-bold border border-brand-orange/30">
                        {pub.type}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        {pub.date}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-2xl text-white mb-3 group-hover:text-brand-orange transition-colors">
                      {pub.title}
                    </h3>

                    <div className="text-sm font-sans font-bold text-slate-300 mb-1">
                      {pub.venue}
                    </div>
                    <div className="text-xs font-mono text-slate-400 mb-6">
                      {pub.institution}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-white/10 flex items-center justify-between relative z-10">
                    <a
                      href={pub.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-mono font-bold text-brand-orange hover:text-white transition-colors"
                    >
                      <span>SEARCH SCHOLAR RECORD</span>
                      <ExternalLink size={13} />
                    </a>
                    <span className="text-xs font-mono text-slate-500">PEER REVIEWED</span>
                  </div>
                </SpotlightCard>
              </RevealBlock>
            ))}
          </div>
        </div>

        {/* Return Button CTA */}
        <div className="text-center pb-24">
          <MagneticButton
            onClick={navigateToMain}
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-brand-orange hover:bg-orange-600 text-white font-sans font-bold text-base shadow-xl shadow-brand-orange/20 transition-colors"
          >
            <ArrowLeft size={18} />
            <span>Back to Full Engineering Portfolio</span>
          </MagneticButton>
        </div>

      </div>
    </motion.div>
  );
};

export default ResearchView;
