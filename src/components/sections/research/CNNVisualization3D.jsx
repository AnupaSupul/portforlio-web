import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Play, Pause, RotateCcw, Layers, Leaf, Cpu, Grid3X3, Network } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import * as THREE from 'three';
import {
  InputLeafStage,
  FeaturePlaneStackStage,
  NeuralClassifierStage,
  EnergyRibbonFlow,
  ReflectiveLabFloor,
} from './CNNStageNodes';

/**
 * Stage metadata for hover tooltips, tap explanations, and fallback rendering.
 * Keeps strictly to conceptual CNN architecture matching Anupa's Rice Leaf Research.
 */
const STAGES = [
  {
    id: 'stage01',
    short: '01 Input',
    title: 'Input Rice Leaf Specimen',
    subtitle: 'RGB Foliar Image Intake',
    icon: Leaf,
    detail:
      'Macro Oryza sativa leaf image displaying necrotic Brown Spot lesions enters the network at normalized input spatial resolution.',
  },
  {
    id: 'stage02',
    short: '02 Conv',
    title: 'Convolution (Feature Extraction)',
    subtitle: 'Spatial Kernel Filtering',
    icon: Grid3X3,
    detail:
      'Early convolutional filters scan edges, chlorophyll boundaries, and necrotic spot contours across multi-channel spatial receptive fields.',
  },
  {
    id: 'stage03',
    short: '03 Maps',
    title: 'Feature Maps (Learned Patterns)',
    subtitle: 'Deep Activation Representations',
    icon: Layers,
    detail:
      'Hierarchical feature maps isolate localized brown lesion textures and chlorotic halos, suppressing healthy background leaf variance.',
  },
  {
    id: 'stage04',
    short: '04 Pool',
    title: 'Pooling (Dimensional Reduction)',
    subtitle: 'Spatial Downsampling & Compression',
    icon: Cpu,
    detail:
      'Max-pooling downscales spatial dimensions across successive planes, preserving dominant pathology signatures while cutting parameter sensitivity.',
  },
  {
    id: 'stage05',
    short: '05 Output',
    title: 'Classification Network (Fully Connected)',
    subtitle: 'Brown Spot — Helminthosporium oryzae',
    icon: Network,
    detail:
      'Flattened feature vectors traverse dense neural connections to classify the leaf condition as Brown Spot (Helminthosporium oryzae).',
  },
];

const checkWebGLSupport = () => {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    const gl =
      window.WebGLRenderingContext &&
      (c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl'));
    const ok = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
};

class CNNErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error) {
    console.error('CNN 3D ErrorBoundary caught:', error);
    this.props.onError?.();
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Inner Three.js / R3F CNN Scientific Scene
 * Renders panoramic horizontal 5-stage pipeline on Desktop/Tablet,
 * and a dedicated compact vertical 3D stack on Mobile screens.
 */
const CNNSceneContent = ({
  isMobile,
  reducedMotion,
  timelineStateRef,
  pointerRef,
  hoveredStage,
  selectedStage,
  onHoverStage,
  onSelectStage,
}) => {
  const { size, camera } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const rigRef = useRef(null);

  // Adaptive camera distance per screen size & optional focus stage on mobile
  useEffect(() => {
    if (isMobile) {
      let targetY = 0.32;
      if (selectedStage === 'stage01') targetY = 3.7;
      else if (selectedStage === 'stage02') targetY = 1.85;
      else if (selectedStage === 'stage03') targetY = 0.15;
      else if (selectedStage === 'stage04') targetY = -1.5;
      else if (selectedStage === 'stage05') targetY = -3.25;

      const z = selectedStage ? 7.8 : 12.8;
      camera.position.set(0, targetY + 0.5, z);
      camera.lookAt(0, targetY, 0);
      camera.updateProjectionMatrix();
    } else {
      const z = aspect < 1.8 ? Math.min(13.8, 10.7 * (1.8 / Math.max(1.1, aspect))) : 10.7;
      camera.position.set(0.05, 0.68, z);
      camera.lookAt(0.05, -0.04, 0);
      camera.updateProjectionMatrix();
    }
  }, [isMobile, aspect, camera, selectedStage]);

  // Subtle ambient camera drift + mouse parallax without fighting user focus
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (rigRef.current) {
      const targetRotY = reducedMotion
        ? 0
        : (isMobile ? 0 : pointerRef.current.x * 0.08) + Math.sin(t * 0.25) * 0.02;
      const targetRotX = reducedMotion
        ? 0.03
        : 0.04 + (isMobile ? 0 : pointerRef.current.y * 0.035);

      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        targetRotY,
        1 - Math.exp(-4.5 * dt)
      );
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        targetRotX,
        1 - Math.exp(-4.5 * dt)
      );
    }
  });

  const activeStage = hoveredStage || selectedStage;
  const ribbonParticles = isMobile ? 8 : 16;

  return (
    <>
      <color attach="background" args={['#070506']} />
      <fog attach="fog" args={['#070506', isMobile ? 11 : 13, isMobile ? 22 : 24]} />

      {/* Scientific ambient lighting combining cool violet depth + warm orange energy highlight */}
      <ambientLight intensity={0.85} color="#281633" />
      <directionalLight position={[-3, 5, 6]} intensity={1.15} color="#FFE7D6" />
      <directionalLight position={[4, 3, -4]} intensity={1.35} color="#FF5500" />
      <pointLight position={[-0.6, 2.6, 3.5]} intensity={1.1} color="#9333EA" distance={14} />

      {/* Procedural HDR studio lightformers for subtle glass & metallic reflections (zero external URLs) */}
      <Environment resolution={64}>
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#FF6A00"
          position={[0, 4, 2]}
          scale={[10, 1.5, 1]}
          rotation={[Math.PI / 2.6, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#A855F7"
          position={[-4, 2, -2]}
          scale={[4, 4, 1]}
          rotation={[0, Math.PI / 4, 0]}
        />
      </Environment>

      <group ref={rigRef}>
        {isMobile ? (
          /* DEDICATED VERTICAL 3D PIPELINE ON MOBILE (< 768px) */
          <group position={[0, -0.05, 0]}>
            <InputLeafStage
              position={[0, 3.65, 0]}
              rotationY={0.22}
              scale={0.78}
              labelPos={[0, 1.38, 0]}
              timelineStateRef={timelineStateRef}
              isHighlighted={activeStage === 'stage01'}
              onHover={onHoverStage}
              onSelect={onSelectStage}
              reducedMotion={reducedMotion}
            />

            <EnergyRibbonFlow
              startPos={[0, 2.75, 0]}
              endPos={[0, 2.42, 0]}
              ribbonKey="ribbon1"
              vertical={true}
              particleCount={ribbonParticles}
              timelineStateRef={timelineStateRef}
              activeHighlight={activeStage === 'stage01' || activeStage === 'stage02'}
              reducedMotion={reducedMotion}
            />

            <FeaturePlaneStackStage
              stageId="stage02"
              title="Convolution"
              subtitle="(Feature Extraction)"
              position={[0, 1.72, 0]}
              labelPos={[0, 1.15, 0]}
              timelineKey="stage02"
              planeCount={4}
              baseSize={1.32}
              variant="conv"
              rotationY={0.42}
              spreadX={0.24}
              spreadZ={-0.18}
              stageScale={0.84}
              timelineStateRef={timelineStateRef}
              isHighlighted={activeStage === 'stage02'}
              onHover={onHoverStage}
              onSelect={onSelectStage}
              reducedMotion={reducedMotion}
            />

            <EnergyRibbonFlow
              startPos={[0, 1.02, 0]}
              endPos={[0, 0.72, 0]}
              ribbonKey="ribbon2"
              vertical={true}
              particleCount={ribbonParticles}
              timelineStateRef={timelineStateRef}
              activeHighlight={activeStage === 'stage02' || activeStage === 'stage03'}
              reducedMotion={reducedMotion}
            />

            <FeaturePlaneStackStage
              stageId="stage03"
              title="Feature Maps"
              subtitle="(Learned Patterns)"
              position={[0, 0.05, 0]}
              labelPos={[0, 1.12, 0]}
              timelineKey="stage03"
              planeCount={4}
              baseSize={1.24}
              variant="fmap"
              rotationY={0.42}
              spreadX={0.24}
              spreadZ={-0.18}
              stageScale={0.84}
              timelineStateRef={timelineStateRef}
              isHighlighted={activeStage === 'stage03'}
              onHover={onHoverStage}
              onSelect={onSelectStage}
              reducedMotion={reducedMotion}
            />

            <EnergyRibbonFlow
              startPos={[0, -0.62, 0]}
              endPos={[0, -0.96, 0]}
              ribbonKey="ribbon3"
              vertical={true}
              particleCount={ribbonParticles}
              timelineStateRef={timelineStateRef}
              activeHighlight={activeStage === 'stage03' || activeStage === 'stage04'}
              reducedMotion={reducedMotion}
            />

            <FeaturePlaneStackStage
              stageId="stage04"
              title="Pooling"
              subtitle="(Dimensional Reduction)"
              position={[0, -1.55, 0]}
              labelPos={[0, 0.92, 0]}
              timelineKey="stage04"
              planeCount={4}
              baseSize={0.94}
              scaleStep={0.12}
              variant="pool"
              rotationY={0.42}
              spreadX={0.2}
              spreadZ={-0.15}
              stageScale={0.88}
              timelineStateRef={timelineStateRef}
              isHighlighted={activeStage === 'stage04'}
              onHover={onHoverStage}
              onSelect={onSelectStage}
              reducedMotion={reducedMotion}
            />

            <EnergyRibbonFlow
              startPos={[0, -2.08, 0]}
              endPos={[0, -2.42, 0]}
              ribbonKey="ribbon4"
              vertical={true}
              particleCount={ribbonParticles}
              timelineStateRef={timelineStateRef}
              activeHighlight={activeStage === 'stage04' || activeStage === 'stage05'}
              reducedMotion={reducedMotion}
            />

            <NeuralClassifierStage
              position={[-0.12, -3.32, 0]}
              labelPos={[0.12, 1.12, 0]}
              stageScale={0.78}
              particleCount={12}
              timelineStateRef={timelineStateRef}
              isHighlighted={activeStage === 'stage05'}
              onHover={onHoverStage}
              onSelect={onSelectStage}
              reducedMotion={reducedMotion}
            />
          </group>
        ) : (
          /* FULL PANORAMIC HORIZONTAL 3D PIPELINE ON DESKTOP & TABLET */
          <>
            {/* Dark reflective grid floor beneath stages */}
            <ReflectiveLabFloor
              y={-1.36}
              stagePositions={[-5.15, -2.35, 0.08, 2.15, 4.55]}
              timelineStateRef={timelineStateRef}
            />

            {/* Stage 01: Input Rice Leaf */}
            <InputLeafStage
              position={[-5.15, 0.36, 0]}
              rotationY={0.34}
              timelineStateRef={timelineStateRef}
              isHighlighted={activeStage === 'stage01'}
              onHover={onHoverStage}
              onSelect={onSelectStage}
              reducedMotion={reducedMotion}
            />

            {/* Wavy Ribbon 01 -> 02 */}
            <EnergyRibbonFlow
              startPos={[-4.12, 0.36, 0.08]}
              endPos={[-3.32, 0.36, 0.12]}
              ribbonKey="ribbon1"
              particleCount={ribbonParticles}
              timelineStateRef={timelineStateRef}
              activeHighlight={activeStage === 'stage01' || activeStage === 'stage02'}
              reducedMotion={reducedMotion}
            />

            {/* Stage 02: Convolution */}
            <FeaturePlaneStackStage
              stageId="stage02"
              title="Convolution"
              subtitle="(Feature Extraction)"
              position={[-2.35, 0.35, 0]}
              timelineKey="stage02"
              planeCount={5}
              baseSize={1.58}
              variant="conv"
              rotationY={0.56}
              spreadX={0.32}
              spreadZ={-0.24}
              timelineStateRef={timelineStateRef}
              isHighlighted={activeStage === 'stage02'}
              onHover={onHoverStage}
              onSelect={onSelectStage}
              reducedMotion={reducedMotion}
            />

            {/* Wavy Ribbon 02 -> 03 */}
            <EnergyRibbonFlow
              startPos={[-1.44, 0.35, -0.1]}
              endPos={[-0.82, 0.35, 0.14]}
              ribbonKey="ribbon2"
              particleCount={ribbonParticles}
              timelineStateRef={timelineStateRef}
              activeHighlight={activeStage === 'stage02' || activeStage === 'stage03'}
              reducedMotion={reducedMotion}
            />

            {/* Stage 03: Feature Maps */}
            <FeaturePlaneStackStage
              stageId="stage03"
              title="Feature Maps"
              subtitle="(Learned Patterns)"
              position={[0.08, 0.35, 0]}
              timelineKey="stage03"
              planeCount={5}
              baseSize={1.44}
              variant="fmap"
              rotationY={0.56}
              spreadX={0.30}
              spreadZ={-0.22}
              timelineStateRef={timelineStateRef}
              isHighlighted={activeStage === 'stage03'}
              onHover={onHoverStage}
              onSelect={onSelectStage}
              reducedMotion={reducedMotion}
            />

            {/* Wavy Ribbon 03 -> 04 */}
            <EnergyRibbonFlow
              startPos={[0.94, 0.35, -0.1]}
              endPos={[1.50, 0.34, 0.1]}
              ribbonKey="ribbon3"
              particleCount={ribbonParticles}
              timelineStateRef={timelineStateRef}
              activeHighlight={activeStage === 'stage03' || activeStage === 'stage04'}
              reducedMotion={reducedMotion}
            />

            {/* Stage 04: Pooling (Visible Dimensional Reduction) */}
            <FeaturePlaneStackStage
              stageId="stage04"
              title="Pooling"
              subtitle="(Dimensional Reduction)"
              position={[2.18, 0.34, 0]}
              timelineKey="stage04"
              planeCount={4}
              baseSize={1.04}
              scaleStep={0.13}
              variant="pool"
              rotationY={0.56}
              spreadX={0.23}
              spreadZ={-0.18}
              timelineStateRef={timelineStateRef}
              isHighlighted={activeStage === 'stage04'}
              onHover={onHoverStage}
              onSelect={onSelectStage}
              reducedMotion={reducedMotion}
            />

            {/* Wavy Ribbon 04 -> 05 */}
            <EnergyRibbonFlow
              startPos={[2.72, 0.34, -0.06]}
              endPos={[3.34, 0.34, 0.04]}
              ribbonKey="ribbon4"
              particleCount={ribbonParticles}
              timelineStateRef={timelineStateRef}
              activeHighlight={activeStage === 'stage04' || activeStage === 'stage05'}
              reducedMotion={reducedMotion}
            />

            {/* Stage 05: Classification Network & BROWN SPOT Panel */}
            <NeuralClassifierStage
              position={[4.45, 0.34, 0]}
              particleCount={24}
              timelineStateRef={timelineStateRef}
              isHighlighted={activeStage === 'stage05'}
              onHover={onHoverStage}
              onSelect={onSelectStage}
              reducedMotion={reducedMotion}
            />
          </>
        )}
      </group>
    </>
  );
};

/**
 * Clean Scientific HTML Fallback if WebGL cannot initialize
 */
const CNNFallback = ({ selectedStage, onSelectStage }) => (
  <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 sm:p-6">
    {STAGES.map((stage) => {
      const Icon = stage.icon;
      const isSelected = selectedStage === stage.id;
      return (
        <button
          key={stage.id}
          type="button"
          onClick={() => onSelectStage(stage.id)}
          className={`text-left rounded-2xl p-4 border transition-all ${
            isSelected
              ? 'bg-[#1f100b] border-[#FF6A00] text-white'
              : 'bg-[#120d0e] border-purple-500/30 hover:border-[#FF6A00]/60 text-slate-200'
          }`}
        >
          <div className="flex items-center gap-2 text-[#FF7A1A] font-mono text-xs font-bold mb-2">
            <Icon size={15} />
            <span>{stage.short}</span>
          </div>
          <div className="text-sm font-bold text-white leading-snug">{stage.title}</div>
          <div className="text-[11px] text-orange-200/75 mt-1">{stage.subtitle}</div>
        </button>
      );
    })}
  </div>
);

/**
 * CNNVisualization3D
 * Real-time interactive 3D Convolutional Neural Network scientific visualization
 * illustrating Brown Spot (Helminthosporium oryzae) rice leaf disease inference.
 */
const CNNVisualization3D = () => {
  const containerRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const timelineRef = useRef(null);

  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [webglReady, setWebglReady] = useState(() => checkWebGLSupport());
  const [isInView, setIsInView] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredStage, setHoveredStage] = useState(null);
  const [selectedStage, setSelectedStage] = useState(null);

  // Neutral initial scalar values used by Three.js useFrame without React re-renders
  const timelineStateRef = useRef({
    stage01: 0.45,
    ribbon1: 0.25,
    stage02: 0.2,
    ribbon2: 0.15,
    stage03: 0.2,
    ribbon3: 0.15,
    stage04: 0.15,
    ribbon4: 0.15,
    stage05nodes: 0.2,
    stage05links: 0.15,
    stage05output: 0.25,
  });

  // Synchronized seamless infinite GSAP energy-wave choreography (7.4s loop)
  useEffect(() => {
    const state = timelineStateRef.current;
    if (reducedMotion) {
      Object.keys(state).forEach((k) => {
        state[k] = 0.65;
      });
      return undefined;
    }

    const pulseStage = (tl, key, start, hold = 0.85) => {
      tl.to(state, { [key]: 1, duration: 0.85, ease: 'sine.inOut' }, start).to(
        state,
        { [key]: 0.15, duration: 1.45, ease: 'sine.inOut' },
        start + hold
      );
    };

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0 });
    pulseStage(tl, 'stage01', 0.0, 0.9);
    pulseStage(tl, 'ribbon1', 0.45, 0.7);
    pulseStage(tl, 'stage02', 0.95, 1.15);
    pulseStage(tl, 'ribbon2', 1.85, 0.75);
    pulseStage(tl, 'stage03', 2.35, 1.2);
    pulseStage(tl, 'ribbon3', 3.25, 0.7);
    pulseStage(tl, 'stage04', 3.7, 1.0);
    pulseStage(tl, 'ribbon4', 4.45, 0.7);
    pulseStage(tl, 'stage05nodes', 4.9, 1.05);
    pulseStage(tl, 'stage05links', 5.25, 1.05);
    pulseStage(tl, 'stage05output', 5.65, 1.35);

    timelineRef.current = tl;

    return () => {
      tl.kill();
      timelineRef.current = null;
    };
  }, [reducedMotion]);

  // Synchronize Pause / Viewport visibility cleanly with GSAP timeline
  useEffect(() => {
    if (!timelineRef.current) return;
    if (isPaused || !isInView) {
      timelineRef.current.pause();
    } else {
      timelineRef.current.resume();
    }
  }, [isPaused, isInView]);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMqChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMqChange);

    let observer;
    if (containerRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => setIsInView(entry.isIntersecting),
        { rootMargin: '150px' }
      );
      observer.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onMqChange);
      observer?.disconnect();
    };
  }, []);

  const handlePointerMove = (e) => {
    if (!containerRef.current || isMobile) return;
    const rect = containerRef.current.getBoundingClientRect();
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const handlePointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
    setHoveredStage(null);
    document.body.style.cursor = 'auto';
  };

  const activeInfo = useMemo(() => {
    const id = hoveredStage || selectedStage;
    return STAGES.find((s) => s.id === id) || null;
  }, [hoveredStage, selectedStage]);

  const fallbackView = (
    <CNNFallback
      selectedStage={selectedStage}
      onSelectStage={(id) => setSelectedStage((prev) => (prev === id ? null : id))}
    />
  );

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full rounded-[28px] bg-[#070506] border border-[#FF5500]/45 shadow-[0_24px_60px_rgba(12,6,4,0.35)] overflow-hidden text-white"
    >
      {/* Subtle violet & burnt-orange ambient backlight inside stage */}
      <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-64 rounded-full bg-purple-700/15 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-64 rounded-full bg-[#FF5500]/15 blur-[120px]" />

      {/* Header Control Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-7 pt-4 sm:pt-5 pb-2 border-b border-white/10">
        <div>
          <div className="text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.18em] text-[#FF7A1A] uppercase">
            CONVOLUTIONAL NEURAL ARCHITECTURE • HELMINTHOSPORIUM ORYZAE
          </div>
          <h3 className="text-sm sm:text-base font-bold text-white tracking-tight font-sans">
            Brown Spot Feature Extraction &amp; Classification Simulation
          </h3>
        </div>

        {/* Interactive Stage Quick-Nav + Play/Pause Control */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="flex flex-wrap items-center gap-1">
            {STAGES.map((stage) => {
              const isSelected = selectedStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedStage((prev) => (prev === stage.id ? null : stage.id))}
                  onMouseEnter={() => setHoveredStage(stage.id)}
                  onMouseLeave={() => setHoveredStage(null)}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold transition-colors ${
                    isSelected
                      ? 'bg-[#FF5500] text-white'
                      : 'bg-white/5 text-slate-300 hover:bg-[#FF5500]/20 hover:text-orange-100 border border-white/10'
                  }`}
                >
                  {stage.short}
                </button>
              );
            })}
            {isMobile && selectedStage && (
              <button
                type="button"
                onClick={() => setSelectedStage(null)}
                className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-300 hover:text-white"
                aria-label="Reset camera overview"
              >
                <RotateCcw size={12} />
              </button>
            )}
          </div>

          {!reducedMotion && (
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#24100A] border border-[#FF5500]/45 text-[10px] font-mono font-bold text-orange-100 hover:border-[#FF6A00] transition-colors"
              aria-label={isPaused ? 'Play simulation' : 'Pause simulation'}
            >
              {isPaused ? <Play size={11} /> : <Pause size={11} />}
              <span>{isPaused ? 'PLAY' : 'PAUSE'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Real-Time Three.js / React Three Fiber Viewport */}
      {!webglReady ? (
        fallbackView
      ) : (
        <div className={`relative w-full ${isMobile ? 'h-[580px]' : 'h-[430px] sm:h-[470px] lg:h-[510px]'}`}>
          <CNNErrorBoundary fallback={fallbackView} onError={() => setWebglReady(false)}>
            <Suspense fallback={fallbackView}>
              <Canvas
                dpr={isMobile ? [1, 1.5] : [1, 2]}
                frameloop={isInView && !isPaused ? 'always' : 'demand'}
                camera={{ position: [0.05, 0.68, 10.7], fov: isMobile ? 44 : 38, near: 0.1, far: 40 }}
                gl={{
                  antialias: true,
                  alpha: false,
                  powerPreference: 'high-performance',
                }}
                onCreated={({ gl }) => {
                  gl.toneMapping = THREE.ACESFilmicToneMapping;
                  gl.toneMappingExposure = 1.15;
                }}
              >
                <CNNSceneContent
                  isMobile={isMobile}
                  reducedMotion={reducedMotion}
                  timelineStateRef={timelineStateRef}
                  pointerRef={pointerRef}
                  hoveredStage={hoveredStage}
                  selectedStage={selectedStage}
                  onHoverStage={setHoveredStage}
                  onSelectStage={(id) => setSelectedStage((prev) => (prev === id ? null : id))}
                />
              </Canvas>
            </Suspense>
          </CNNErrorBoundary>
        </div>
      )}

      {/* Stage Scientific Explanation Tray (Framer Motion UI transitions) */}
      <div className="relative z-20 px-4 sm:px-7 py-3 bg-[#0c0809]/95 border-t border-white/10">
        <AnimatePresence mode="wait">
          {activeInfo ? (
            <motion.div
              key={activeInfo.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-[#FF5500]/20 border border-[#FF5500]/50 flex items-center justify-center text-[#FF7A1A] shrink-0">
                  <activeInfo.icon size={14} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white flex flex-wrap items-center gap-2">
                    <span>{activeInfo.title}</span>
                    <span className="text-[10px] font-mono text-[#FF8A33] font-normal">{activeInfo.subtitle}</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-300 leading-snug mt-0.5">{activeInfo.detail}</p>
                </div>
              </div>
              {selectedStage && (
                <button
                  type="button"
                  onClick={() => setSelectedStage(null)}
                  className="text-[10px] font-mono text-orange-300 hover:text-white uppercase self-start sm:self-center shrink-0"
                >
                  Clear Selection ×
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="default-caption"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400"
            >
              <span>
                {isMobile
                  ? 'Tap any stage pill or 3D layer above to inspect feature extraction.'
                  : 'Hover or click any stage in the 3D CNN pipeline to highlight connections and inspect transformation details.'}
              </span>
              <span className="text-[#FF8A33] font-semibold">
                {isPaused ? 'SIMULATION PAUSED' : 'CONTINUOUS SCIENTIFIC SIMULATION'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CNNVisualization3D;
