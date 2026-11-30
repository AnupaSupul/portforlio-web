import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

const checkIsTouch = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches;
};

const MagneticButton = ({ children, className = '', strength = 0.28, onClick, ...props }) => {
  const btnRef = useRef(null);
  const [isTouch] = useState(checkIsTouch);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springConfig = { stiffness: 320, damping: 20, mass: 0.4 };
  const x = useSpring(rawX, springConfig);
  const y = useSpring(rawY, springConfig);

  const handlePointerMove = (e) => {
    if (isTouch || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    rawX.set((e.clientX - centerX) * strength);
    rawY.set((e.clientY - centerY) * strength);
  };

  const handlePointerLeave = () => {
    if (isTouch) return;
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={btnRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileHover={!isTouch ? { scale: 1.03 } : undefined}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      className={`will-change-transform ${className}`}
      style={{
        x: isTouch ? 0 : x,
        y: isTouch ? 0 : y,
      }}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default MagneticButton;
