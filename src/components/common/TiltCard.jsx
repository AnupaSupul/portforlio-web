import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useMotionTemplate } from 'framer-motion';

const checkIsTouch = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: coarse)').matches;
};

const TiltCard = ({
  children,
  className = '',
  maxTilt = 6,
  scale = 1.01,
  glare = true,
  onClick,
}) => {
  const cardRef = useRef(null);
  const [isTouch] = useState(checkIsTouch);
  const [isHovered, setIsHovered] = useState(false);

  // Raw motion values updated at 120fps without triggering React state re-renders
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  // Spring physics for butter-smooth damped rotation
  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const rotateX = useSpring(rawRotateX, springConfig);
  const rotateY = useSpring(rawRotateY, springConfig);
  const glareBackground = useMotionTemplate`radial-gradient(280px circle at ${glareX}% ${glareY}%, rgba(255, 85, 0, 0.15), transparent 72%)`;

  const handlePointerMove = (e) => {
    if (isTouch || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    rawRotateX.set(((y - centerY) / centerY) * -maxTilt);
    rawRotateY.set(((x - centerX) / centerX) * maxTilt);
    glareX.set((x / rect.width) * 100);
    glareY.set((y / rect.height) * 100);
  };

  const handlePointerEnter = () => {
    if (!isTouch) setIsHovered(true);
  };

  const handlePointerLeave = () => {
    if (isTouch) return;
    setIsHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileHover={!isTouch ? { scale } : undefined}
      whileTap={isTouch ? { scale: 0.985 } : undefined}
      transition={{ type: 'spring', stiffness: 360, damping: 26 }}
      className={`relative preserve-3d will-change-transform ${className}`}
      style={{
        transformPerspective: 1100,
        rotateX: isTouch ? 0 : rotateX,
        rotateY: isTouch ? 0 : rotateY,
      }}
    >
      {children}
      {glare && !isTouch && (
        <motion.div
          className="absolute inset-0 rounded-[inherit] pointer-events-none transition-opacity duration-300 z-20"
          style={{
            opacity: isHovered ? 1 : 0,
            background: glareBackground,
          }}
        />
      )}
    </motion.div>
  );
};

export default TiltCard;
