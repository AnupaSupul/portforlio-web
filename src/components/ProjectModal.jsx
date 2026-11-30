import React, { useState, useEffect } from 'react';
import { X, Activity, Shield, CheckCircle2, Cpu, Layers, Github, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const modalSlideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 60 : -60,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction) => ({
    x: direction > 0 ? -60 : 60,
    opacity: 0,
  }),
};

const ProjectModal = ({ project, onClose }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [slideDir, setSlideDir] = useState(1);

  // Lock body scroll & close on Escape
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Auto-play for gallery if multiple slides
  useEffect(() => {
    if (!project?.details?.gallery || project.details.gallery.length <= 1) return;
    const interval = setInterval(() => {
      setSlideDir(1);
      setActiveSlide(prev => (prev + 1) % project.details.gallery.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [project]);

  if (!project) return null;

  const { details } = project;
  const githubUrl = project.github || 'https://github.com/AnupaSupul';
  const gallery = details?.gallery || [];

  const goPrev = () => {
    setSlideDir(-1);
    setActiveSlide((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const goNext = () => {
    setSlideDir(1);
    setActiveSlide((prev) => (prev + 1) % gallery.length);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2.5 sm:p-6">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="absolute inset-0 bg-slate-950/85 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Modal Content */}
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="relative w-full max-w-5xl max-h-[92vh] bg-slate-900 border border-white/15 rounded-3xl overflow-hidden flex flex-col shadow-2xl z-10"
      >

        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-white/10 bg-slate-900/95 backdrop-blur-md z-20">
          <div className="min-w-0 pr-3">
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-mono text-brand-orange uppercase tracking-wider mb-1">
              <span>FEATURED SPECIFICATION</span>
              <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
            </div>
            <h2 className="font-display font-bold text-xl sm:text-3xl text-white tracking-tight truncate">
              {project.title}
            </h2>
          </div>
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.9, rotate: 90 }}
            onClick={onClose}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/5 hover:bg-brand-orange text-slate-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
            aria-label="Close modal"
          >
            <X size={20} />
          </motion.button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          {/* Interactive Draggable Gallery Section */}
          {gallery.length > 0 && (
            <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full bg-black group overflow-hidden touch-pan-y">
              <AnimatePresence initial={false} custom={slideDir} mode="popLayout">
                <motion.div
                  key={activeSlide}
                  custom={slideDir}
                  variants={modalSlideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: 'spring', stiffness: 300, damping: 30 },
                    opacity: { duration: 0.25 },
                  }}
                  drag={gallery.length > 1 ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    if (gallery.length <= 1) return;
                    if (info.offset.x < -40 || info.velocity.x < -250) goNext();
                    else if (info.offset.x > 40 || info.velocity.x > 250) goPrev();
                  }}
                  className="absolute inset-0 w-full h-full"
                >
                  <img
                    src={gallery[activeSlide].url}
                    alt={gallery[activeSlide].caption}
                    draggable={false}
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-full p-4 sm:p-8 pointer-events-none">
                    <p className="text-white text-sm sm:text-lg font-sans font-medium drop-shadow-md">
                      {gallery[activeSlide].caption}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Prev / Next controls */}
              {gallery.length > 1 && (
                <>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    onClick={goPrev}
                    className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/60 hover:bg-brand-orange text-white flex items-center justify-center transition-all sm:opacity-0 sm:group-hover:opacity-100 z-20"
                    aria-label="Previous slide"
                  >
                    <ChevronLeft size={20} />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.88 }}
                    onClick={goNext}
                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/60 hover:bg-brand-orange text-white flex items-center justify-center transition-all sm:opacity-0 sm:group-hover:opacity-100 z-20"
                    aria-label="Next slide"
                  >
                    <ChevronRight size={20} />
                  </motion.button>
                </>
              )}

              {/* Dots */}
              {gallery.length > 1 && (
                <div className="absolute bottom-4 sm:bottom-6 right-4 sm:right-6 flex gap-2 z-20">
                  {gallery.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSlideDir(idx > activeSlide ? 1 : -1);
                        setActiveSlide(idx);
                      }}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        idx === activeSlide ? 'bg-brand-orange w-6' : 'bg-white/40 w-2'
                      }`}
                      aria-label={`Slide ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {details ? (
            <div className="p-5 sm:p-10 grid md:grid-cols-3 gap-7 sm:gap-10">
              {/* Main Content (Left 2/3) */}
              <div className="md:col-span-2 space-y-8">

                {/* Overview */}
                <section>
                  <h3 className="font-display font-bold text-xl text-white mb-3 flex items-center gap-2.5">
                    <Activity size={20} className="text-brand-orange" />
                    <span>Executive Overview</span>
                  </h3>
                  <p className="font-sans text-slate-300 leading-relaxed text-sm sm:text-lg font-light">
                    {details.overview}
                  </p>
                </section>

                {/* Problem & Solution Cards */}
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="bg-red-500/10 border border-red-500/20 p-5 rounded-2xl">
                    <h4 className="text-red-400 font-mono font-bold mb-2 text-xs uppercase flex items-center gap-2">
                      <Shield size={14} /> The Problem
                    </h4>
                    <p className="font-sans text-slate-300 text-sm leading-relaxed font-light">
                      {details.problem}
                    </p>
                  </div>
                  <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-2xl">
                    <h4 className="text-emerald-400 font-mono font-bold mb-2 text-xs uppercase flex items-center gap-2">
                      <CheckCircle2 size={14} /> The Engineered Solution
                    </h4>
                    <p className="font-sans text-slate-300 text-sm leading-relaxed font-light">
                      {details.solution}
                    </p>
                  </div>
                </div>

                {/* Key Features */}
                <section>
                  <h3 className="font-display font-bold text-xl text-white mb-4">
                    Key Architectural Capabilities
                  </h3>
                  <ul className="grid sm:grid-cols-2 gap-3">
                    {details.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-slate-300 text-sm font-sans font-light">
                        <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-brand-orange shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Outcome */}
                <section className="border-t border-white/10 pt-6">
                  <h3 className="font-display font-bold text-lg text-white mb-2">
                    Measured Impact &amp; Outcome
                  </h3>
                  <p className="font-sans text-slate-300 italic text-sm leading-relaxed bg-white/5 p-4 rounded-xl border border-white/10">
                    "{details.outcome}"
                  </p>
                </section>
              </div>

              {/* Sidebar (Right 1/3) */}
              <div className="space-y-6">
                {/* Tech Stack Card */}
                <div className="bg-slate-800/60 rounded-2xl p-6 border border-white/10">
                  <h3 className="text-xs font-mono font-bold text-brand-orange mb-4 uppercase tracking-wider flex items-center gap-2">
                    <Cpu size={16} /> Technical Stack
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs text-slate-400 font-mono mb-1">Frontend Layer</div>
                      <div className="text-white font-sans text-sm font-semibold">{details.techStack.frontend}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400 font-mono mb-1">Backend Services</div>
                      <div className="text-white font-sans text-sm font-semibold">{details.techStack.backend}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-400 font-mono mb-1">Persistence &amp; Vector</div>
                      <div className="text-white font-sans text-sm font-semibold">{details.techStack.database}</div>
                    </div>
                  </div>
                </div>

                {/* My Role Card */}
                <div className="bg-slate-800/60 rounded-2xl p-6 border border-white/10">
                  <h3 className="text-xs font-mono font-bold text-brand-orange mb-4 uppercase tracking-wider flex items-center gap-2">
                    <Layers size={16} /> Engineering Contributions
                  </h3>
                  <p className="font-sans text-slate-300 text-sm leading-relaxed font-light">
                    {details.role}
                  </p>
                </div>

                {/* Actions */}
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-6 bg-brand-orange hover:bg-orange-600 text-white font-sans font-bold text-sm rounded-xl transition-colors shadow-lg shadow-brand-orange/20 flex items-center justify-center gap-2"
                >
                  <Github size={18} />
                  <span>View Source on GitHub</span>
                </motion.a>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-500 font-sans">
              Detailed specification coming soon.
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ProjectModal;
