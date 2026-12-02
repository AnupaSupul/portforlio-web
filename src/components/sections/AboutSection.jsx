import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import AcademicInternship from './about/AcademicInternship';
import FullStackProcessor3D from './about/FullStackProcessor3D';
import BuilderResearcher from './about/BuilderResearcher';

gsap.registerPlugin(ScrollTrigger);

/**
 * 01 / ABOUT SECTION — Dark Futuristic 3-Column Studio Showcase
 * Left:   Academic Foundation & Industry Internship (Portrait + Orbital Rings + Signature)
 * Center: Interactive 3D Full-Stack Architecture Processor (Three.js + R3F + Drei)
 * Right:  The Builder & The Researcher Dimension Switcher
 */
const AboutSection = () => {
  const [activeDimension, setActiveDimension] = useState('builder');
  const [pulseTrigger, setPulseTrigger] = useState(0);
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.about-header-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 86%',
          once: true,
          fastScrollEnd: true,
        },
      });

      gsap.from('.about-panel', {
        y: 22,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 92%',
          once: true,
          fastScrollEnd: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="py-16 sm:py-20 lg:py-24 bg-[#100B0A] text-white relative overflow-x-clip border-t border-[#FF5500]/25"
    >
      {/* Atmospheric Dark Orange Studio Lighting */}
      <div className="pointer-events-none absolute -top-24 -left-32 w-[480px] h-[480px] rounded-full bg-[#FF5500]/22 blur-[140px]" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[520px] rounded-full bg-[#24100A]/80 blur-[150px]" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#FF5500]/16 blur-[140px]" />

      {/* Subtle architectural dot matrix */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,106,0,0.14)_1px,transparent_1px)] [background-size:28px_28px] opacity-25" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">

        {/* Compact Editorial Header Strip preserving all factual intro details */}
        <div className="grid lg:grid-cols-12 gap-4 sm:gap-6 items-end mb-7 sm:mb-9">
          <div className="lg:col-span-7 about-header-reveal">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="w-1.5 h-5 bg-[#FF5500] rounded-full shadow-[0_0_12px_#FF5500]" />
              <span className="text-[11px] font-mono font-bold tracking-[0.2em] text-[#FF6A00] uppercase">
                01 / ABOUT
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.06] font-sans">
              Beyond <span className="text-[#FF5500]">the Syntax</span>
            </h2>
          </div>

          <div className="lg:col-span-5 about-header-reveal">
            <p className="text-xs sm:text-sm text-orange-100/75 font-sans leading-relaxed">
              Computer Science undergraduate at the{' '}
              <strong className="text-[#FF6A00] font-semibold">University of Ruhuna</strong>, operating across full-stack software engineering, cloud architectures, and deep learning research.
            </p>
          </div>
        </div>

        {/* Exact 3-Column Futuristic Studio Composition */}
        <div className="about-bento-grid grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">

          {/* LEFT COLUMN (3 cols): Portrait + Academic Foundation + Industry Internship */}
          <div className="lg:col-span-3 min-w-0">
            <AcademicInternship />
          </div>

          {/* CENTRE COLUMN (6 cols): Interactive 3D Full-Stack Architecture Processor */}
          <div className="lg:col-span-6 min-w-0 about-panel">
            <FullStackProcessor3D
              activeDimension={activeDimension}
              pulseTrigger={pulseTrigger}
            />
          </div>

          {/* RIGHT COLUMN (3 cols): The Builder & The Researcher Stacked Cards */}
          <div className="lg:col-span-3 min-w-0">
            <BuilderResearcher
              activeDimension={activeDimension}
              onSelectDimension={setActiveDimension}
              onViewArchitecture={() => setPulseTrigger((n) => n + 1)}
            />
          </div>

        </div>
      </div>
    </section>
  );
};

export default AboutSection;
