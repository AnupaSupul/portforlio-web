import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div className="fixed top-0 left-0 right-0 h-[3px] z-[80] pointer-events-none bg-transparent">
      <motion.div
        className="h-full w-full origin-left bg-gradient-to-r from-[#FF5500] via-amber-400 to-[#FF6A00] shadow-[0_0_12px_rgba(255,85,0,0.85)]"
        style={{ scaleX }}
      />
    </div>
  );
};

export default ScrollProgress;
