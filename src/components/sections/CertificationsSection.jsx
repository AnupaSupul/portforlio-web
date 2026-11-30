import React, { useState } from 'react';
import { ExternalLink, Download, X, ShieldCheck, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { experienceData } from '../../data/experienceData';
import TiltCard from '../common/TiltCard';
import MagneticButton from '../common/MagneticButton';
import { RevealText, RevealBlock, SpotlightCard } from '../common/MotionPrimitives';

const CertificationsSection = () => {
  const [activeCertModal, setActiveCertModal] = useState(null);

  const certs = experienceData.certifications;

  return (
    <section id="certifications" className="py-20 lg:py-36 bg-[#FAF8F5] text-slate-900 relative overflow-x-clip border-t-2 border-orange-200">
      {/* Radiant ambient orange lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[550px] bg-brand-orange/10 rounded-full blur-[180px] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#fed7aa_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-10 relative z-10">

        {/* Section Header */}
        <div className="max-w-3xl mb-12 sm:mb-16">
          <RevealBlock y={12} duration={0.45}>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-6 bg-brand-orange rounded-full" />
              <span className="text-xs font-mono font-bold tracking-widest text-brand-orange uppercase">
                07 / CERTIFICATIONS
              </span>
            </div>
          </RevealBlock>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.08] font-sans">
            <RevealText>AWS Cloud</RevealText>
            <RevealText delay={0.1} className="text-brand-orange">Certifications</RevealText>
          </h2>
          <RevealBlock delay={0.14}>
            <p className="text-sm sm:text-lg text-slate-700 font-sans mt-3 sm:mt-4 font-normal leading-relaxed">
              Industry-recognized AWS accreditations validating core cloud architectures, compute, storage, networking, and cloud security best practices.
            </p>
          </RevealBlock>
        </div>

        {/* Curated Credential Gallery Grid with 3D Tilt & Spotlight Glow */}
        <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
          {certs.map((cert, index) => {
            const pdfPath = `/certificates/${cert.pdf}`;
            return (
              <RevealBlock key={index} delay={index * 0.08} y={24}>
                <TiltCard maxTilt={5} className="h-full">
                  <SpotlightCard className="bg-white rounded-3xl p-5 sm:p-8 border-2 border-orange-200 hover:border-brand-orange shadow-md hover:shadow-2xl transition-colors duration-300 flex flex-col justify-between relative overflow-hidden h-full">
                    <div className="border-beam-glow" />
                    {/* Top Orange Gradient Bar */}
                    <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-brand-orange via-amber-400 to-orange-600" />

                    <div className="relative z-10">
                      {/* AWS Emblem Row */}
                      <div className="flex items-center justify-between mb-6 sm:mb-8">
                        <div className="flex flex-col">
                          <span className="text-2xl font-black text-slate-900 tracking-tighter font-sans">
                            aws
                          </span>
                          {/* AWS Orange Smile */}
                          <div className="w-10 h-2 border-b-2 border-brand-orange rounded-full -mt-0.5" />
                        </div>

                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-brand-orange text-xs font-mono font-bold border border-orange-300">
                          <ShieldCheck size={14} />
                          Verified
                        </span>
                      </div>

                      <span className="text-xs font-mono text-brand-orange font-bold uppercase tracking-wider block mb-2">
                        {cert.issuer}
                      </span>

                      <h3 className="text-lg sm:text-xl font-black text-slate-900 group-hover:text-brand-orange transition-colors font-sans mb-3 leading-tight">
                        {cert.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 font-sans leading-relaxed font-normal mb-6 sm:mb-8">
                        {cert.desc}
                      </p>
                    </div>

                    {/* Layered Actions: View PDF Modal & Direct Download */}
                    <div className="pt-4 sm:pt-6 border-t border-orange-100 flex items-center gap-3 relative z-10">
                      <MagneticButton
                        onClick={() => setActiveCertModal({ ...cert, url: pdfPath })}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-orange hover:bg-orange-600 text-white text-xs font-sans font-bold transition-colors shadow-md shadow-brand-orange/30 group-hover:shadow-lg"
                      >
                        <span>View Certificate</span>
                        <ExternalLink size={14} />
                      </MagneticButton>

                      <motion.a
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.92 }}
                        href={pdfPath}
                        download={cert.pdf}
                        className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-orange-50 hover:bg-orange-100 text-brand-orange border border-orange-200 transition-colors shrink-0"
                        title="Download Official PDF"
                      >
                        <Download size={16} />
                      </motion.a>
                    </div>
                  </SpotlightCard>
                </TiltCard>
              </RevealBlock>
            );
          })}
        </div>

        {/* Credential Authenticity Banner */}
        <RevealBlock delay={0.18} y={16}>
          <div className="mt-14 p-5 sm:p-6 rounded-2xl bg-white border-2 border-orange-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <Award className="text-brand-orange shrink-0" size={26} />
              <p className="text-sm text-slate-700 font-sans">
                Authentic credential records issued by <strong className="text-slate-900 font-bold">Amazon Web Services Training and Certification</strong>.
              </p>
            </div>
            <a
              href="/cv/AnupaSupulCV.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono font-bold text-brand-orange hover:underline whitespace-nowrap"
            >
              VERIFY IN OFFICIAL CV (PDF) →
            </a>
          </div>
        </RevealBlock>

      </div>

      {/* PDF Modal Viewer with AnimatePresence Spring Open/Close */}
      <AnimatePresence>
        {activeCertModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
              onClick={() => setActiveCertModal(null)}
            />
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border-2 border-brand-orange overflow-hidden relative z-10"
            >
              <div className="px-4 sm:px-6 py-4 border-b border-orange-200 flex items-center justify-between bg-orange-50/50">
                <div className="flex items-center gap-3 min-w-0 pr-2">
                  <ShieldCheck className="text-brand-orange shrink-0" size={22} />
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm sm:text-base text-slate-900 leading-tight truncate">
                      {activeCertModal.title}
                    </h4>
                    <p className="text-xs text-slate-500 font-mono truncate">
                      {activeCertModal.issuer}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={activeCertModal.url}
                    download
                    className="p-2 rounded-xl text-slate-500 hover:text-brand-orange hover:bg-orange-100 transition-colors"
                    title="Download PDF"
                  >
                    <Download size={18} />
                  </a>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setActiveCertModal(null)}
                    className="p-2 rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 transition-colors"
                    title="Close viewer"
                  >
                    <X size={20} />
                  </motion.button>
                </div>
              </div>

              <div className="flex-1 bg-slate-900 p-2 sm:p-4 overflow-hidden flex items-center justify-center min-h-[400px]">
                <iframe
                  src={`${activeCertModal.url}#toolbar=0`}
                  title={activeCertModal.title}
                  className="w-full h-full min-h-[500px] rounded-xl border border-slate-700 bg-white"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default CertificationsSection;
