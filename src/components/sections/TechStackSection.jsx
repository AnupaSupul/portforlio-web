import React, { useState } from 'react';
import { Server, Database, Cpu, Cloud, Code, CheckCircle2, Sparkles, Activity, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import TiltCard from '../common/TiltCard';
import { RevealText, RevealBlock, SpotlightCard } from '../common/MotionPrimitives';

const TECH_LAYERS = [
  {
    id: 'frontend',
    number: '01',
    title: 'FRONTEND & CLIENT LAYER',
    subtitle: 'Responsive user interfaces with client-side state management and component architecture.',
    icon: Code,
    accent: '#FF5500',
    technologies: [
      { name: 'React.js', role: 'Component UI Architecture' },
      { name: 'Next.js', role: 'Server-Side Rendering & App Routing' },
      { name: 'Tailwind CSS', role: 'Utility-First Responsive Styling' },
      { name: 'JavaScript (ES6+)', role: 'Modern Asynchronous Scripting' },
      { name: 'HTML5 / CSS3', role: 'Semantic Layout & Web Standards' }
    ]
  },
  {
    id: 'application',
    number: '02',
    title: 'APPLICATION & SERVICES LAYER',
    subtitle: 'Backend microservices, REST APIs, enterprise logic, and asynchronous request routing.',
    icon: Server,
    accent: '#FF5500',
    technologies: [
      { name: 'Node.js', role: 'Event-Driven Runtime Environment' },
      { name: 'Express.js', role: 'RESTful API Routing & Middleware' },
      { name: 'Spring Boot', role: 'Enterprise Java Microservices' },
      { name: 'FastAPI', role: 'High-Performance Python Async APIs' },
      { name: 'Java 17', role: 'Object-Oriented Backend Systems' },
      { name: 'Python', role: 'Backend Services & AI Scripting' }
    ]
  },
  {
    id: 'data',
    number: '03',
    title: 'DATA & RETRIEVAL LAYER',
    subtitle: 'Relational ACID integrity, document storage, and persistent vector databases for RAG.',
    icon: Database,
    accent: '#FF6A00',
    technologies: [
      { name: 'MySQL', role: 'Relational Schema & Structured Queries' },
      { name: 'MongoDB', role: 'Document Storage & NoSQL Schemas' },
      { name: 'ChromaDB', role: 'Persistent Vector Embeddings for RAG' },
      { name: 'SQL', role: 'Complex Joins & Database Transactions' }
    ]
  },
  {
    id: 'ai',
    number: '04',
    title: 'AI & DEEP LEARNING LAYER',
    subtitle: 'Convolutional neural networks for computer vision, feature extraction, and LLM integrations.',
    icon: Cpu,
    accent: '#FF5500',
    technologies: [
      { name: 'TensorFlow & Keras', role: 'Deep Learning Model Training' },
      { name: 'VGG16 & VGG19', role: 'Transfer Learning Architectures' },
      { name: 'CNN Architectures', role: 'Computer Vision Feature Extraction' },
      { name: 'Sentence Transformers', role: 'Contextual Vector Embeddings' },
      { name: 'OpenRouter & Gemini', role: 'Large Language Model API Integration' }
    ]
  },
  {
    id: 'infrastructure',
    number: '05',
    title: 'CLOUD & INFRASTRUCTURE LAYER',
    subtitle: 'Containerized deployment environments, cloud instances, object storage, and version control.',
    icon: Cloud,
    accent: '#FF6A00',
    technologies: [
      { name: 'Docker', role: 'Multi-Stage Containerization' },
      { name: 'Amazon EC2', role: 'Cloud Compute Instances' },
      { name: 'Amazon S3', role: 'Object Storage & Static Assets' },
      { name: 'Git & GitHub', role: 'Version Control & Collaborative Workflows' },
      { name: 'Postman', role: 'API Testing & Endpoint Validation' }
    ]
  }
];

const TechStackSection = () => {
  const [selectedLayerId, setSelectedLayerId] = useState('application');

  const activeLayer = TECH_LAYERS.find(l => l.id === selectedLayerId) || TECH_LAYERS[1];

  return (
    <section
      id="skills"
      className="py-16 sm:py-20 lg:py-36 bg-gradient-to-b from-[#FFF7ED] via-[#FAF8F5] to-[#FFF7ED] text-slate-900 relative overflow-x-clip border-t-2 border-orange-200 w-full"
    >
      {/* Radiant orange ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[600px] bg-brand-orange/15 rounded-full blur-[190px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#fed7aa_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-10 relative z-10 w-full box-border">

        {/* Section Header with editorial masked reveal */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-16 gap-4 sm:gap-6">
          <div>
            <RevealBlock y={12} duration={0.45}>
              <div className="flex items-center gap-2 mb-2 sm:mb-3">
                <span className="w-2 h-6 bg-brand-orange rounded-full" />
                <span className="text-xs font-mono font-bold tracking-widest text-brand-orange uppercase">
                  02 / TECH STACK
                </span>
              </div>
            </RevealBlock>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.08] font-sans">
              <RevealText>Technical</RevealText>
              <RevealText delay={0.1} className="text-brand-orange">Expertise</RevealText>
            </h2>
          </div>

          <RevealBlock delay={0.15} y={16}>
            <p className="text-sm sm:text-lg text-slate-700 font-sans max-w-md font-normal leading-relaxed">
              An interconnected software engineering ecosystem spanning client interfaces, backend microservices, vector retrieval, and AWS cloud containerization.
            </p>
          </RevealBlock>
        </div>

        {/* Mobile Quick-Jump Layer Filter Tabs with sliding layoutId pill */}
        <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto pb-2 mb-4 w-full [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TECH_LAYERS.map((l) => {
            const isTabActive = selectedLayerId === l.id;
            return (
              <motion.button
                key={l.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setSelectedLayerId(l.id)}
                className={`relative px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold whitespace-nowrap transition-colors shrink-0 ${
                  isTabActive
                    ? 'text-white'
                    : 'bg-white border border-orange-200 text-slate-700 hover:border-brand-orange hover:bg-orange-50'
                }`}
              >
                {isTabActive && (
                  <motion.span
                    layoutId="mobileTechTabPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 bg-brand-orange rounded-xl shadow-md shadow-brand-orange/35"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1">
                  <span className={isTabActive ? 'text-orange-100' : 'text-brand-orange'}>{l.number}</span>
                  <span>{l.title.split('&')[0].trim()}</span>
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* 2-Column Layered Ecosystem */}
        <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full">

          {/* LEFT: Full Interactive Architecture System (Col span 7 on desktop, full width on mobile) */}
          <div className="lg:col-span-7 flex flex-col gap-3 sm:gap-3.5 w-full min-w-0">
            <div className="flex items-center justify-between text-xs font-mono text-brand-orange font-bold pb-2 px-1 border-b border-orange-200 mb-1">
              <span className="flex items-center gap-1.5">
                <Activity size={14} className="text-brand-orange animate-pulse" />
                <span className="text-[11px] sm:text-xs">INTERCONNECTED SYSTEM ARCHITECTURE</span>
              </span>
              <span className="text-[10px] sm:text-xs text-orange-400">TAP TO EXPAND</span>
            </div>

            {TECH_LAYERS.map((layer, index) => {
              const isSelected = selectedLayerId === layer.id;
              const Icon = layer.icon;

              return (
                <RevealBlock key={layer.id} delay={index * 0.06} y={18} className="relative w-full min-w-0">
                  {/* Layer Card with spring hover/tap & spotlight glow */}
                  <SpotlightCard
                    onClick={() => setSelectedLayerId(layer.id)}
                    enableTapScale={true}
                    spotlightColor={isSelected ? 'rgba(255, 106, 0, 0.18)' : 'rgba(255, 85, 0, 0.1)'}
                    className={`cursor-pointer rounded-2xl p-3.5 sm:p-5 border-2 transition-colors duration-300 shadow-sm w-full box-border overflow-hidden ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#240B02] to-[#3B1304] text-white border-brand-orange ring-4 ring-brand-orange/20 shadow-xl shadow-brand-orange/20 lg:translate-x-2'
                        : 'bg-white border-orange-100 hover:border-brand-orange hover:bg-orange-50/50'
                    }`}
                  >
                    {/* Header Row */}
                    <div className="flex items-center justify-between gap-2 w-full relative z-10">
                      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
                        {/* Layer Step Badge */}
                        <span className={`text-[10px] sm:text-xs font-mono font-bold px-2 sm:px-2.5 py-1 rounded-xl shadow-sm transition-colors shrink-0 ${
                          isSelected ? 'bg-brand-orange text-white' : 'bg-orange-100 text-brand-orange'
                        }`}>
                          {layer.number}
                        </span>

                        {/* Icon & Title */}
                        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                          <motion.div
                            animate={isSelected ? { rotate: [0, -6, 0], scale: 1.05 } : { scale: 1 }}
                            transition={{ duration: 0.35 }}
                            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                              isSelected ? 'bg-brand-orange text-white' : 'bg-orange-50 border border-orange-200 text-brand-orange'
                            }`}
                          >
                            <Icon size={17} />
                          </motion.div>
                          <div className="min-w-0 flex-1">
                            <h3 className={`text-xs sm:text-base font-bold font-sans tracking-tight leading-snug break-words ${
                              isSelected ? 'text-white' : 'text-slate-900'
                            }`}>
                              {layer.title}
                            </h3>
                            {/* Summary tech names: visible when not expanded */}
                            {!isSelected && (
                              <p className="text-[10px] sm:text-xs font-mono mt-0.5 truncate text-slate-500">
                                {layer.technologies.slice(0, 3).map(t => t.name).join(' • ')} + {layer.technologies.length - 3} more
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {isSelected && (
                          <motion.span
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-mono font-bold text-white uppercase bg-brand-orange px-2.5 py-1 rounded-full shadow-md"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            <span>Active</span>
                          </motion.span>
                        )}
                        {/* Mobile Chevron with smooth spring rotate */}
                        <span className="lg:hidden p-1 text-slate-400">
                          <ChevronDown size={18} className={`transition-transform duration-300 ${isSelected ? 'rotate-180 text-brand-orange' : 'text-slate-400'}`} />
                        </span>
                        {/* Desktop Arrow */}
                        <span className={`hidden lg:inline-block text-base font-bold transition-transform duration-300 ${isSelected ? 'text-brand-orange rotate-90' : 'text-slate-400 group-hover:translate-x-1'}`}>
                          →
                        </span>
                      </div>
                    </div>

                    {/* MOBILE INLINE ANIMATED ACCORDION DETAILS */}
                    <AnimatePresence initial={false}>
                      {isSelected && (
                        <motion.div
                          key={`mobile-panel-${layer.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden lg:hidden w-full relative z-10"
                        >
                          <div className="mt-3.5 pt-3 border-t border-orange-500/30 space-y-2.5 w-full">
                            <p className="text-xs text-orange-100 font-sans leading-relaxed font-light break-words">
                              {layer.subtitle}
                            </p>

                            <div className="text-[10px] font-mono text-orange-300 font-bold uppercase tracking-wider flex items-center gap-1.5 pt-1">
                              <Sparkles size={11} className="text-brand-orange" />
                              <span>ENGINEERED TECHNOLOGIES & ROLES</span>
                            </div>

                            <div className="space-y-1.5 w-full">
                              {layer.technologies.map((tech, tIdx) => (
                                <motion.div
                                  key={tech.name}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.04 * tIdx, duration: 0.25 }}
                                  className="bg-[#2E1106]/95 rounded-xl p-2 sm:p-2.5 border border-orange-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-0.5 sm:gap-2 shadow-sm w-full box-border"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="w-1.5 h-1.5 rounded-full bg-brand-orange shrink-0 animate-pulse-dot" />
                                    <span className="text-xs font-bold text-white font-sans truncate">
                                      {tech.name}
                                    </span>
                                  </div>
                                  <span className="text-[10px] font-mono text-orange-200/90 pl-3.5 sm:pl-0 leading-tight break-words">
                                    {tech.role}
                                  </span>
                                </motion.div>
                              ))}
                            </div>

                            <div className="pt-2 mt-2 border-t border-orange-500/20 flex items-center justify-between text-[10px] font-mono text-orange-200">
                              <span className="flex items-center gap-1 text-emerald-400 font-bold">
                                <CheckCircle2 size={12} />
                                <span>Verified in Production</span>
                              </span>
                              <span className="text-orange-300">Production Ready</span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </SpotlightCard>

                  {/* Visual Data Flow Arrow Between Layers */}
                  {index < TECH_LAYERS.length - 1 && (
                    <div className="flex justify-center my-1.5 relative">
                      <motion.div
                        animate={isSelected ? { scaleY: [1, 1.35, 1], opacity: [0.7, 1, 0.7] } : {}}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className={`w-1 h-3 rounded-full transition-colors ${
                          isSelected ? 'bg-brand-orange shadow-md shadow-brand-orange/50' : 'bg-orange-200'
                        }`}
                      />
                    </div>
                  )}
                </RevealBlock>
              );
            })}
          </div>

          {/* RIGHT: Active Layer Inspection Card (Col span 5, persistent sticky on desktop) */}
          <div className="hidden lg:block lg:col-span-5 sticky top-28 w-full min-w-0">
            <TiltCard maxTilt={5}>
              <div className="bg-gradient-to-br from-[#240B02] via-[#3B1304] to-[#1A0701] rounded-3xl p-8 border-2 border-brand-orange text-white shadow-2xl relative overflow-hidden group/detail w-full box-border">
                {/* Top orange glow */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-orange/20 rounded-full blur-3xl pointer-events-none animate-pulse-slow" />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeLayer.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3.5">
                        <motion.div
                          initial={{ scale: 0.85, rotate: -8 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                          className="w-12 h-12 rounded-2xl bg-brand-orange text-white flex items-center justify-center shadow-lg shadow-brand-orange/40 shrink-0"
                        >
                          <activeLayer.icon size={26} />
                        </motion.div>
                        <div>
                          <span className="text-[10px] font-mono text-orange-300 font-bold uppercase tracking-wider block">
                            LAYER {activeLayer.number} SPECIFICATION
                          </span>
                          <h3 className="text-xl font-black text-white font-sans tracking-tight">
                            {activeLayer.title}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-orange-100 font-sans leading-relaxed mb-6 font-light">
                      {activeLayer.subtitle}
                    </p>

                    {/* Detailed Technology Nodes */}
                    <div className="space-y-3 mb-6">
                      <span className="text-[11px] font-mono text-orange-300 uppercase font-bold tracking-wider block flex items-center gap-1.5">
                        <Sparkles size={12} className="text-brand-orange" />
                        <span>ENGINEERED TECHNOLOGIES & ROLES</span>
                      </span>

                      {activeLayer.technologies.map((tech, idx) => (
                        <motion.div
                          key={tech.name}
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.04, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                          whileHover={{ x: 4 }}
                          className="bg-[#2E1106]/90 backdrop-blur-sm rounded-2xl p-3.5 border border-orange-500/40 hover:border-brand-orange hover:bg-[#3B1508] transition-colors flex items-center justify-between gap-3 shadow-sm"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-2 h-2 rounded-full bg-brand-orange shadow-sm animate-pulse-dot shrink-0" />
                            <span className="text-sm font-bold text-white font-sans truncate">
                              {tech.name}
                            </span>
                          </div>
                          <span className="text-xs font-mono text-orange-200 text-right shrink-0">
                            {tech.role}
                          </span>
                        </motion.div>
                      ))}
                    </div>

                    {/* Architecture Integration Notice */}
                    <div className="pt-4 border-t border-orange-500/30 flex items-center justify-between text-xs font-mono text-orange-200">
                      <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                        <CheckCircle2 size={14} />
                        Verified in Production
                      </span>
                      <span className="text-orange-300">Production Ready</span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </TiltCard>
          </div>

        </div>

      </div>
    </section>
  );
};

export default TechStackSection;
