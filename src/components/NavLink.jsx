import React from 'react';
import { motion } from 'framer-motion';

const NavLink = ({ id, label, isAction = false, onClick, isActive }) => (
  <motion.button
    onClick={() => onClick(id)}
    whileTap={{ scale: 0.94 }}
    className={`text-sm font-medium transition-colors duration-200 relative px-2 py-1 ${
      isAction
        ? 'bg-brand-orange/10 text-brand-orange border border-brand-orange/50 rounded-full px-4 py-1 hover:bg-brand-orange hover:text-white'
        : isActive
          ? 'text-brand-orange font-bold drop-shadow-[0_0_8px_rgba(255,85,0,0.45)]'
          : 'text-slate-400 hover:text-brand-orange'
    }`}
  >
    <span className="relative z-10">{label}</span>
    {!isAction && isActive && (
      <motion.span
        layoutId="stickyNavActivePill"
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-brand-orange shadow-[0_0_10px_rgba(255,85,0,0.85)] rounded-full"
      />
    )}
  </motion.button>
);

export default NavLink;
