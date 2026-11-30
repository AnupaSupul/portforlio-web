import React, { useState } from 'react';
import { motion, useMotionValue, useMotionTemplate } from 'framer-motion';

const checkIsCoarsePointer = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches;
};

const revealLineVariants = {
  hidden: { y: '100%', opacity: 0 },
  visible: { y: '0%', opacity: 1 },
};

/**
 * Agency-grade vertical mask line reveal for editorial headlines.
 * Observes a non-moving outer wrapper so IntersectionObserver always fires reliably on scroll jumps & mobile.
 */
export const RevealText = ({
  children,
  delay = 0,
  duration = 0.65,
  className = '',
  as = 'div',
}) => {
  const Component = motion[as] || motion.div;

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.05 }}
      className={`overflow-hidden ${className}`}
    >
      <Component
        variants={revealLineVariants}
        transition={{
          duration,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </Component>
    </motion.div>
  );
};

/**
 * Scroll-triggered directional reveal with mobile-safe low intersection threshold
 * so tall cards on narrow screens always trigger cleanly.
 */
export const RevealBlock = ({
  children,
  delay = 0,
  y = 20,
  x = 0,
  duration = 0.55,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 0.04 }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Interactive cursor spotlight card (desktop fine pointer) + tactile spring tap (mobile coarse pointer).
 * Uses MotionValues directly so mouse tracking triggers zero React re-renders.
 */
export const SpotlightCard = ({
  children,
  className = '',
  spotlightColor = 'rgba(255, 85, 0, 0.14)',
  enableTapScale = false,
  onClick,
  ...props
}) => {
  const [isCoarse] = useState(checkIsCoarsePointer);
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const handlePointerMove = (e) => {
    if (isCoarse) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handlePointerLeave = () => {
    if (isCoarse) return;
    mouseX.set(-300);
    mouseY.set(-300);
  };

  const spotlightBg = useMotionTemplate`radial-gradient(320px circle at ${mouseX}px ${mouseY}px, ${spotlightColor}, transparent 75%)`;

  return (
    <motion.div
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileTap={enableTapScale ? { scale: 0.985 } : undefined}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className={`relative group ${className}`}
      {...props}
    >
      {!isCoarse && (
        <motion.div
          className="pointer-events-none absolute -inset-px rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
          style={{ background: spotlightBg }}
        />
      )}
      {children}
    </motion.div>
  );
};

/**
 * Traveling glowing orange pulse indicator for data/architecture connectors.
 */
export const FlowBeamBadge = ({ label, delay = 0 }) => {
  return (
    <div className="flex justify-center -my-2 relative z-10">
      <motion.div
        initial={{ opacity: 0.85, scale: 0.96 }}
        animate={{ opacity: [0.85, 1, 0.85], scale: [0.98, 1.02, 0.98] }}
        transition={{ duration: 2.2, repeat: Infinity, delay, ease: 'easeInOut' }}
        className="px-3 py-0.5 rounded-full bg-brand-orange text-white text-[9px] font-mono font-bold flex items-center gap-1.5 shadow-md shadow-brand-orange/50 relative overflow-hidden"
      >
        <motion.span
          animate={{ x: ['-100%', '220%'] }}
          transition={{ duration: 2.4, repeat: Infinity, delay, ease: 'easeInOut' }}
          className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none"
        />
        <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
        <span>{label}</span>
        <motion.span
          animate={{ y: [0, 2, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          ↓
        </motion.span>
      </motion.div>
    </div>
  );
};

