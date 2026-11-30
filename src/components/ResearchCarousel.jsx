import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const carouselVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 50 : -50,
    opacity: 0,
    scale: 1.04,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
  },
  exit: (direction) => ({
    x: direction > 0 ? -50 : 50,
    opacity: 0,
    scale: 0.98,
  }),
};

// Animated Research Carousel with Framer Motion transitions & drag gestures
const ResearchCarousel = ({ items }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const prevSlide = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused, items.length]);

  const currentItem = items[currentIndex];

  return (
    <div
      className="relative w-full aspect-[16/9] md:aspect-[21/9] overflow-hidden rounded-2xl border border-orange-500/30 bg-black group shadow-xl touch-pan-y"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={currentIndex}
          custom={direction}
          variants={carouselVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: 'spring', stiffness: 280, damping: 28 },
            opacity: { duration: 0.35 },
            scale: { duration: 0.6 },
          }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.2}
          onDragEnd={(_, info) => {
            if (info.offset.x < -40 || info.velocity.x < -250) nextSlide();
            else if (info.offset.x > 40 || info.velocity.x > 250) prevSlide();
          }}
          className="absolute inset-0 z-10 cursor-grab active:cursor-grabbing"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black z-10 opacity-80 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent z-10 pointer-events-none" />

          <img
            src={currentItem.image}
            alt={currentItem.title}
            draggable={false}
            className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-1000"
          />

          <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8 z-20 pointer-events-none">
            <div className="inline-block px-3 py-1 rounded-full bg-brand-orange text-white text-[10px] sm:text-xs font-mono font-bold uppercase mb-2">
              Field Specimen {currentIndex + 1}
            </div>
            <h4 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-1 sm:mb-2 font-sans">
              {currentItem.title}
            </h4>
            <p className="text-slate-300 text-xs sm:text-sm max-w-xl font-sans line-clamp-2 sm:line-clamp-none">
              {currentItem.description}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Dots */}
      <div className="absolute bottom-5 sm:bottom-8 right-5 sm:right-8 z-30 flex items-center gap-2">
        {items.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setDirection(idx > currentIndex ? 1 : -1);
              setCurrentIndex(idx);
            }}
            className={`h-2 rounded-full transition-all duration-300 ${
              idx === currentIndex ? 'w-8 bg-brand-orange' : 'w-2 bg-white/40 hover:bg-white'
            }`}
            aria-label={`Slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default ResearchCarousel;
