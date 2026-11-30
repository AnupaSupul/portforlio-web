import React, { useRef } from 'react';
import { Briefcase, Award, Users, ChevronRight, Calendar } from 'lucide-react';
import { motion, useScroll, useSpring } from 'framer-motion';
import TiltCard from '../common/TiltCard';
import { RevealText, RevealBlock, SpotlightCard } from '../common/MotionPrimitives';

const ExperienceSection = () => {
  const timelineRef = useRef(null);

  // Scroll-linked vertical orange timeline bar with spring momentum (works seamlessly on mobile & desktop)
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 78%', 'end 85%'],
  });
  const scaleY = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section id="experience" className="py-20 lg:py-36 bg-[#FAF8F5] text-slate-900 relative overflow-x-clip border-t-2 border-orange-200">
      {/* Radiant ambient orange lighting */}
      <div className="absolute top-1/2 left-10 w-[700px] h-[500px] bg-brand-orange/10 rounded-full blur-[180px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#fed7aa_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-10 relative z-10">

        {/* Section Header */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <RevealBlock y={12} duration={0.45}>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-6 bg-brand-orange rounded-full" />
              <span className="text-xs font-mono font-bold tracking-widest text-brand-orange uppercase">
                05 / EXPERIENCE & LEADERSHIP
              </span>
            </div>
          </RevealBlock>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.08] font-sans">
            <RevealText>Engineering Experience &amp;</RevealText>
            <RevealText delay={0.1} className="text-brand-orange">Leadership Track</RevealText>
          </h2>
          <RevealBlock delay={0.14}>
            <p className="text-sm sm:text-lg text-slate-700 font-sans mt-3 sm:mt-4 font-normal leading-relaxed">
              Hands-on professional software engineering in an Agile development lifecycle, coupled with university-wide hackathon leadership.
            </p>
          </RevealBlock>
        </div>

        {/* Editorial Vertical Orange Timeline with Framer Motion Scroll-Linked Progress */}
        <div ref={timelineRef} className="relative pl-10 sm:pl-16 space-y-8 sm:space-y-12 max-w-4xl">
          {/* Base Background Track Line */}
          <div className="absolute left-[7px] sm:left-[11px] top-4 bottom-4 w-1 bg-orange-200/80 rounded-full" />

          {/* Dynamic Scroll-Linked Electric-Orange Timeline Bar */}
          <motion.div
            style={{ scaleY }}
            className="absolute left-[6px] sm:left-[10px] top-4 bottom-4 w-1.5 bg-gradient-to-b from-brand-orange via-[#FF6A00] to-brand-orange rounded-full origin-top shadow-[0_0_12px_rgba(255,85,0,0.8)]"
          />

          {/* Animated Traveling Light Beam on Timeline Line */}
          <div className="absolute left-[6px] sm:left-[10px] top-0 bottom-0 w-1.5 overflow-hidden pointer-events-none">
            <div className="w-full h-24 bg-gradient-to-b from-transparent via-white to-transparent animate-timeline-flow" />
          </div>

          {/* ITEM 1: BotCalm Software Engineer Internship */}
          <RevealBlock delay={0.05} y={24} className="relative group">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="absolute -left-[38px] sm:-left-[54px] top-2 w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-brand-orange text-white flex items-center justify-center shadow-lg shadow-brand-orange/50 ring-4 ring-orange-200 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 z-10"
            >
              <Briefcase size={18} />
            </motion.div>

            <TiltCard maxTilt={4}>
              <SpotlightCard className="bg-white rounded-3xl p-4 sm:p-10 border-2 border-orange-200 hover:border-brand-orange shadow-md hover:shadow-2xl transition-colors duration-300 relative overflow-hidden">
                <div className="border-beam-glow" />
                <div className="relative z-10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-brand-orange text-white text-[10px] sm:text-xs font-mono font-bold uppercase w-max shadow-sm shadow-brand-orange/30">
                      Professional Software Internship
                    </span>
                    <span className="text-xs sm:text-sm font-mono text-brand-orange font-bold flex items-center gap-1.5">
                      <Calendar size={14} />
                      April 20, 2026 – October 29, 2026
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-3xl font-black text-slate-900 font-sans tracking-tight mb-1">
                    Intern Software Engineer
                  </h3>
                  <div className="text-sm sm:text-base font-bold text-brand-orange mb-4 sm:mb-6 font-sans">
                    BotCalm
                  </div>

                  {/* Exact Verified Responsibilities */}
                  <div className="space-y-2.5 sm:space-y-3">
                    {[
                      'React.js and Next.js development for database-driven web applications.',
                      'REST API development, endpoint documentation, and microservice integration.',
                      'Database-driven application engineering with SQL and NoSQL data structures.',
                      'Full-stack architecture workflows and modern release cycle deployments.',
                      'Agile collaboration with cross-functional engineering teams in daily standups and sprint reviews.',
                      'Software testing, quality assurance, code review, and systematic bug fixing.'
                    ].map((item, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.1 }}
                        transition={{ delay: 0.04 * idx, duration: 0.35 }}
                        className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm text-slate-700 font-sans"
                      >
                        <ChevronRight size={15} className="text-brand-orange shrink-0 mt-0.5 stroke-[3]" />
                        <span>{item}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            </TiltCard>
          </RevealBlock>

          {/* ITEM 2: RushCoder 3.0 Hackathon Leader */}
          <RevealBlock delay={0.1} y={24} className="relative group">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.05 }}
              className="absolute -left-[38px] sm:-left-[54px] top-2 w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-brand-orange text-white flex items-center justify-center shadow-lg shadow-brand-orange/50 ring-4 ring-orange-200 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 z-10"
            >
              <Award size={18} />
            </motion.div>

            <TiltCard maxTilt={4}>
              <SpotlightCard className="bg-white rounded-3xl p-4 sm:p-10 border-2 border-orange-200 hover:border-brand-orange shadow-md hover:shadow-2xl transition-colors duration-300 relative overflow-hidden">
                <div className="border-beam-glow" />
                <div className="relative z-10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-orange-100 text-brand-orange text-[10px] sm:text-xs font-mono font-bold uppercase w-max">
                      University Leadership
                    </span>
                    <span className="text-xs font-mono text-slate-600 font-bold">
                      Flagship Coding Event
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-2xl font-black text-slate-900 font-sans tracking-tight mb-1">
                    Organizing Committee Member &amp; Public Relations Team Leader
                  </h3>
                  <div className="text-xs sm:text-sm font-bold text-slate-700 mb-3 sm:mb-4 font-sans">
                    RushCoder 3.0 Hackathon — University of Ruhuna
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 font-sans leading-relaxed font-light">
                    Spearheaded comprehensive public relations, university outreach campaigns, participant engagement, and media coordination for the annual coding hackathon organized by the Department of Computer Science.
                  </p>
                </div>
              </SpotlightCard>
            </TiltCard>
          </RevealBlock>

          {/* ITEM 3: Sasnaka Sansadaya */}
          <RevealBlock delay={0.15} y={24} className="relative group">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.1 }}
              className="absolute -left-[38px] sm:-left-[54px] top-2 w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-brand-orange text-white flex items-center justify-center shadow-lg shadow-brand-orange/50 ring-4 ring-orange-200 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300 z-10"
            >
              <Users size={18} />
            </motion.div>

            <TiltCard maxTilt={4}>
              <SpotlightCard className="bg-white rounded-3xl p-4 sm:p-10 border-2 border-orange-200 hover:border-brand-orange shadow-md hover:shadow-2xl transition-colors duration-300 relative overflow-hidden">
                <div className="border-beam-glow" />
                <div className="relative z-10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-orange-100 text-brand-orange text-[10px] sm:text-xs font-mono font-bold uppercase w-max">
                      Community Development
                    </span>
                    <span className="text-xs font-mono text-slate-600 font-bold">
                      National Outreach
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-2xl font-black text-slate-900 font-sans tracking-tight mb-1">
                    Active Member
                  </h3>
                  <div className="text-xs sm:text-sm font-bold text-slate-700 mb-3 sm:mb-4 font-sans">
                    Sasnaka Sansadaya
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 font-sans leading-relaxed font-light">
                    Contributed to national student mentoring initiatives, higher education guidance workshops, and community development programs across Sri Lanka.
                  </p>
                </div>
              </SpotlightCard>
            </TiltCard>
          </RevealBlock>

        </div>

      </div>
    </section>
  );
};

export default ExperienceSection;
