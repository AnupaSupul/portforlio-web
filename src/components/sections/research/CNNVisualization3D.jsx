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

const STAGES = [
  {
    id: 'stage01',
    short: '01 Input',
    title: 'Input Rice Leaf Specimen',
    subtitle: 'RGB Foliar Image Intake',
    camX: -4.5,
    icon: Leaf,
    detail:
      'Macro Oryza sativa leaf specimen displaying necrotic Brown Spot lesions enters the network at normalized spatial resolution.',
  },
  {
    id: 'stage02',
    short: '02 Conv',
    title: 'Convolution (Feature Extraction)',
    subtitle: 'Spatial Kernel Filtering',
    camX: -2.25,
    icon: Grid3X3,
    detail:
      'Early convolutional filters scan chlorophyll boundaries, veins, and necrotic lesion contours across multi-channel spatial kernels.',
  },
  {
    id: 'stage03',
    short: '03 Maps',
    title: 'Feature Maps (Learned Patterns)',
    subtitle: 'Deep Activation Representations',
    camX: 0.08,
    icon: Layers,
    detail:
      'Hierarchical purple and amber activation maps isolate spatial lesion patterns while suppressing healthy foliage variation.',
  },
  {
    id: 'stage04',
    short: '04 Pool',
    title: 'Pooling (Dimensional Reduction)',
    subtitle: 'Spatial Downsampling & Compression',
    camX: 2.18,
    icon: Cpu,
    detail:
      'Pooling compresses spatial resolution across smaller stacked planes, retaining dominant pathology signatures cleanly.',
  },
  {
    id: 'stage05',
    short: '05 Output',
    title: 'Classification Network (Fully Connected)',
    subtitle: 'Brown Spot — Helminthosporium oryzae',
    camX: 4.35,
    icon: Network,
    detail:
      'Flattened spatial embeddings propagate across dense neural synapses to classify Brown Spot (Helminthosporium oryzae).',
  },
];

const STAGE_X_MAP = {
  stage01: -5.05,
  stage02: -2.35,
  stage03: 0.08,
  stage04: 2.18,
  stage05: 4.88,
};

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
 * Inner Three.js / R3F Scientific CNN Pipeline Scene.
 * Desktop & Tablet: Wide panoramic 5-stage 3D view with smooth interactive stage focus.
 * Mobile: Smart Auto-Tracking 3D Camera Rail gliding along the full horizontal pipeline at large legible scale,
 * or locking cleanly onto any stage selected via tap/buttons.
 */
const CNNSceneContent = ({
  isMobile,
  isPaused,
  isInView,
  reducedMotion,
  timelineStateRef,
  simTimeRef,
  pointerRef,
  hoveredStage,
  selectedStage,
  onHoverStage,
  onSelectStage,
}) => {
  const { size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const rigRef = useRef(null);
  const camTargetRef = useRef(new THREE.Vector3(0.05, 0.2, 0));

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const cam = state.camera;

    // Advance paused-safe simulation clock ONLY while actively playing & visible
    if (!isPaused && isInView && !reducedMotion) {
      simTimeRef.current += dt;
    }
    const t = simTimeRef.current;

    // 1. Determine responsive damped Camera goal
    let goalCamX = 0.05;
    let goalCamY = 0.72;
    let goalCamZ = aspect < 1.8 ? Math.min(13.8, 10.6 * (1.8 / Math.max(1.1, aspect))) : 10.6;
    let goalLookX = 0.05;
    let goalLookY = -0.02;

    if (isMobile) {
      if (selectedStage && STAGE_X_MAP[selectedStage] !== undefined) {
        goalCamX = STAGE_X_MAP[selectedStage];
        goalLookX = STAGE_X_MAP[selectedStage];
      } else {
        // Mobile Camera Rail closely tracks the live 13s wave Input (0s) -> Output (11s) -> seamless return (11-13s)
        const p = timelineStateRef.current.cycleProgress || 0;
        const railFactor =
          p <= 0.85
            ? THREE.MathUtils.smoothstep(p, 0, 0.85)
            : 1 - THREE.MathUtils.smoothstep(p, 0.85, 1.0);
        const railX = THREE.MathUtils.lerp(-4.95, 4.85, railFactor);
        goalCamX = railX;
        goalLookX = railX;
      }
      goalCamY = 0.65;
      goalCamZ = 6.95;
      goalLookY = 0.14;
    } else if (selectedStage && STAGE_X_MAP[selectedStage] !== undefined) {
      // Gentle cinematic desktop focus subtly shifting toward selected stage without losing pipeline context
      goalCamX = STAGE_X_MAP[selectedStage] * 0.42;
      goalLookX = STAGE_X_MAP[selectedStage] * 0.34;
      goalCamY = 0.68;
      goalCamZ = Math.max(9.2, goalCamZ - 1.35);
    }

    const damp = 1 - Math.exp(-3.8 * dt);
    cam.position.set(
      THREE.MathUtils.lerp(cam.position.x, goalCamX, damp),
      THREE.MathUtils.lerp(cam.position.y, goalCamY, damp),
      THREE.MathUtils.lerp(cam.position.z, goalCamZ, damp)
    );

    camTargetRef.current.set(
      THREE.MathUtils.lerp(camTargetRef.current.x, goalLookX, damp),
      THREE.MathUtils.lerp(camTargetRef.current.y, goalLookY, damp),
      0
    );
    cam.lookAt(camTargetRef.current);

    // 2. Subtle mouse-driven parallax + slow breathing perspective drift
    if (rigRef.current) {
      const targetRotY = reducedMotion
        ? 0
        : (isMobile ? 0 : pointerRef.current.x * 0.075) + Math.sin(t * 0.25) * 0.018;
      const targetRotX = reducedMotion
        ? 0.02
        : 0.025 + (isMobile ? 0 : pointerRef.current.y * 0.032);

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
  const ribbonParticles = isMobile ? 12 : 20;

  return (
    <>
      <color attach="background" args={['#090606']} />
      <fog attach="fog" args={['#090606', isMobile ? 9 : 14, isMobile ? 18 : 25]} />

      {/* Scientific violet + burnt-orange ambient and key studio lighting */}
      <ambientLight intensity={0.9} color="#281633" />
      <directionalLight position={[-3, 5, 6]} intensity={1.15} color="#FFE7D6" />
      <directionalLight position={[4, 3, -4]} intensity={1.35} color="#FF5500" />
      <pointLight position={[-0.4, 2.5, 3.6]} intensity={1.1} color="#9333EA" distance={15} />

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
        <ReflectiveLabFloor
          y={-1.36}
          stagePositions={[-5.15, -2.35, 0.08, 2.15, 4.55]}
          timelineStateRef={timelineStateRef}
          simTimeRef={simTimeRef}
        />

        {/* Stage 01: Input Rice Leaf */}
        <InputLeafStage
          position={[-5.15, 0.36, 0]}
          rotationY={0.34}
          timelineStateRef={timelineStateRef}
          simTimeRef={simTimeRef}
          isHighlighted={activeStage === 'stage01'}
          dimmed={Boolean(selectedStage && selectedStage !== 'stage01')}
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
          simTimeRef={simTimeRef}
          activeHighlight={activeStage === 'stage01' || activeStage === 'stage02'}
          dimmed={Boolean(selectedStage && selectedStage !== 'stage01' && selectedStage !== 'stage02')}
        />

        {/* Stage 02: Convolution */}
        <FeaturePlaneStackStage
          stageId="stage02"
          title="Convolution"
          subtitle="(Feature Extraction)"
          position={[-2.35, 0.35, 0]}
          timelineKey="stage02"
          planeCount={isMobile ? 4 : 5}
          baseSize={1.58}
          variant="conv"
          rotationY={0.56}
          spreadX={0.32}
          spreadZ={-0.24}
          timelineStateRef={timelineStateRef}
          simTimeRef={simTimeRef}
          isHighlighted={activeStage === 'stage02'}
          dimmed={Boolean(selectedStage && selectedStage !== 'stage02')}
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
          simTimeRef={simTimeRef}
          activeHighlight={activeStage === 'stage02' || activeStage === 'stage03'}
          dimmed={Boolean(selectedStage && selectedStage !== 'stage02' && selectedStage !== 'stage03')}
        />

        {/* Stage 03: Feature Maps */}
        <FeaturePlaneStackStage
          stageId="stage03"
          title="Feature Maps"
          subtitle="(Learned Patterns)"
          position={[0.08, 0.35, 0]}
          timelineKey="stage03"
          planeCount={isMobile ? 4 : 5}
          baseSize={1.44}
          variant="fmap"
          rotationY={0.56}
          spreadX={0.30}
          spreadZ={-0.22}
          timelineStateRef={timelineStateRef}
          simTimeRef={simTimeRef}
          isHighlighted={activeStage === 'stage03'}
          dimmed={Boolean(selectedStage && selectedStage !== 'stage03')}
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
          simTimeRef={simTimeRef}
          activeHighlight={activeStage === 'stage03' || activeStage === 'stage04'}
          dimmed={Boolean(selectedStage && selectedStage !== 'stage03' && selectedStage !== 'stage04')}
        />

        {/* Stage 04: Pooling (Dimensional Reduction) */}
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
          simTimeRef={simTimeRef}
          isHighlighted={activeStage === 'stage04'}
          dimmed={Boolean(selectedStage && selectedStage !== 'stage04')}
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
          simTimeRef={simTimeRef}
          activeHighlight={activeStage === 'stage04' || activeStage === 'stage05'}
          dimmed={Boolean(selectedStage && selectedStage !== 'stage04' && selectedStage !== 'stage05')}
        />

        {/* Stage 05: Classification Network & BROWN SPOT Panel */}
        <NeuralClassifierStage
          position={[4.45, 0.34, 0]}
          particleCount={isMobile ? 16 : 26}
          timelineStateRef={timelineStateRef}
          simTimeRef={simTimeRef}
          isHighlighted={activeStage === 'stage05'}
          dimmed={Boolean(selectedStage && selectedStage !== 'stage05')}
          onHover={onHoverStage}
          onSelect={onSelectStage}
          reducedMotion={reducedMotion}
        />
      </group>
    </>
  );
};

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
 * Real-time Three.js + React Three Fiber + GSAP master-timeline 3D Convolutional Neural Network visualization
 * with 13s seamless looping wave, interactive stage camera focus, true Pause/Play, and Reset controls.
 */
const CNNVisualization3D = ({ embedded = false }) => {
  const containerRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const timelineRef = useRef(null);
  const simTimeRef = useRef(0);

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

  const timelineStateRef = useRef({
    cycleProgress: 0,
    stage01: 0.4,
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

  // Synchronized 13-Second Infinite Master Animation Sequence (0-2s, 2-5s, 5-8s, 8-10.2s, 10.2-12.2s, 12-13s seamless transition)
  useEffect(() => {
    const state = timelineStateRef.current;
    if (reducedMotion) {
      Object.keys(state).forEach((k) => {
        state[k] = k === 'cycleProgress' ? 0.5 : 0.65;
      });
      return undefined;
    }

    const pulseStage = (tl, key, start, peakDuration, fadeDuration) => {
      tl.to(state, { [key]: 1, duration: peakDuration, ease: 'sine.inOut' }, start).to(
        state,
        { [key]: 0.16, duration: fadeDuration, ease: 'sine.inOut' },
        start + peakDuration
      );
    };

    const tl = gsap.timeline({ repeat: -1 });
    tl.fromTo(
      state,
      { cycleProgress: 0 },
      { cycleProgress: 1, duration: 13.0, ease: 'none' },
      0
    );

    // 0-2s: Input specimen & ribbon 1
    pulseStage(tl, 'stage01', 0.0, 1.35, 2.2);
    pulseStage(tl, 'ribbon1', 0.8, 1.3, 1.8);
    // 2-5s: Convolution planes & ribbon 2
    pulseStage(tl, 'stage02', 2.0, 2.0, 2.3);
    pulseStage(tl, 'ribbon2', 3.7, 1.3, 1.8);
    // 5-8s: Feature Maps evolving patterns & ribbon 3
    pulseStage(tl, 'stage03', 5.0, 2.2, 2.3);
    pulseStage(tl, 'ribbon3', 6.9, 1.2, 1.7);
    // 8-10.2s: Pooling reduction & ribbon 4
    pulseStage(tl, 'stage04', 8.0, 1.6, 2.0);
    pulseStage(tl, 'ribbon4', 9.2, 1.1, 1.6);
    // 10.2-12.2s: Classification nodes -> links -> Brown Spot panel; 12-13s seamless fade
    pulseStage(tl, 'stage05nodes', 10.1, 1.3, 1.5);
    pulseStage(tl, 'stage05links', 10.6, 1.3, 1.4);
    pulseStage(tl, 'stage05output', 11.0, 1.2, 1.0);

    timelineRef.current = tl;

    return () => {
      tl.kill();
      timelineRef.current = null;
    };
  }, [reducedMotion]);

  // Synchronize Pause / Viewport visibility cleanly without restarting GSAP position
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
        { rootMargin: '160px' }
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

  const handleReset = () => {
    setSelectedStage(null);
    setHoveredStage(null);
    setIsPaused(false);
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
      className={`relative w-full bg-[#090606] text-white overflow-hidden ${
        embedded
          ? 'rounded-2xl border border-[#FF5500]/35'
          : 'rounded-[28px] border border-[#FF5500]/45 shadow-[0_24px_60px_rgba(12,6,4,0.35)]'
      }`}
    >
      {/* Subtle violet & burnt-orange ambient backlight inside stage */}
      <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-64 rounded-full bg-purple-700/15 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-64 rounded-full bg-[#FF5500]/15 blur-[120px]" />

      {/* Header Control Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-6 pt-3.5 sm:pt-4 pb-2.5 border-b border-white/10">
        <div className="min-w-0">
          <div className="text-[10px] font-mono font-bold tracking-[0.16em] text-[#FF7A1A] uppercase">
            CNN-BASED DEEP LEARNING PIPELINE
          </div>
          <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight font-sans truncate">
            Brown Spot Feature Extraction &amp; Classification Simulation
          </h3>
        </div>

        {/* Touch-Friendly Functional Controls: 01 Input .. 05 Output + Pause/Play + Reset */}
        <div className="flex flex-wrap items-center gap-1.5">
          {STAGES.map((stage) => {
            const isSelected = selectedStage === stage.id;
            return (
              <motion.button
                key={stage.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedStage((prev) => (prev === stage.id ? null : stage.id))}
                onMouseEnter={() => setHoveredStage(stage.id)}
                onMouseLeave={() => setHoveredStage(null)}
                className={`px-2.5 py-1.5 min-h-[30px] rounded-lg text-[10px] font-mono font-semibold transition-colors ${
                  isSelected
                    ? 'bg-[#FF5500] text-white shadow-[0_0_16px_rgba(255,85,0,0.45)]'
                    : 'bg-white/5 text-slate-300 hover:bg-[#FF5500]/20 hover:text-orange-100 border border-white/10'
                }`}
              >
                {stage.short}
              </motion.button>
            );
          })}

          {!reducedMotion && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[30px] rounded-lg bg-[#24100A] border border-[#FF5500]/50 text-[10px] font-mono font-bold text-orange-100 hover:border-[#FF6A00] transition-colors"
              aria-label={isPaused ? 'Play animation' : 'Pause animation'}
            >
              {isPaused ? <Play size={11} /> : <Pause size={11} />}
              <span>{isPaused ? 'PLAY' : 'PAUSE'}</span>
            </motion.button>
          )}

          {(selectedStage || isPaused) && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.94 }}
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[30px] rounded-lg bg-white/5 border border-white/15 text-[10px] font-mono font-semibold text-slate-200 hover:text-white hover:border-[#FF6A00]/60 transition-colors"
              aria-label="Reset pipeline view"
            >
              <RotateCcw size={11} />
              <span>RESET</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Real-Time Three.js / R3F Stage Viewport */}
      {!webglReady ? (
        fallbackView
      ) : (
        <div className={`relative w-full ${isMobile ? 'h-[360px]' : 'h-[380px] sm:h-[420px] lg:h-[445px]'}`}>
          <CNNErrorBoundary fallback={fallbackView} onError={() => setWebglReady(false)}>
            <Suspense fallback={fallbackView}>
              <Canvas
                dpr={isMobile ? [1, 1.5] : [1, 2]}
                frameloop={isInView ? 'always' : 'demand'}
                camera={{ position: [0.05, 0.72, 10.6], fov: isMobile ? 42 : 38, near: 0.1, far: 40 }}
                gl={{
                  antialias: true,
                  alpha: false,
                  powerPreference: 'high-performance',
                }}
                onCreated={({ gl }) => {
                  gl.toneMapping = THREE.ACESFilmicToneMapping;
                  gl.toneMappingExposure = 1.18;
                }}
              >
                <CNNSceneContent
                  isMobile={isMobile}
                  isPaused={isPaused}
                  isInView={isInView}
                  reducedMotion={reducedMotion}
                  timelineStateRef={timelineStateRef}
                  simTimeRef={simTimeRef}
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

      {/* Stage Explanation & Interactive Controls Footer */}
      <div className="relative z-20 px-4 sm:px-6 py-3 bg-[#0c0809]/95 border-t border-white/10">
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
                  onClick={handleReset}
                  className="text-[10px] font-mono text-orange-300 hover:text-white uppercase self-start sm:self-center shrink-0"
                >
                  Overview ×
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
                  ? 'Camera follows signal flow across all 5 CNN stages — tap a pill above to focus any layer.'
                  : 'Hover or click any stage to highlight pathways, focus camera, and inspect transformation details.'}
              </span>
              <span className="text-[#FF8A33] font-semibold">
                {isPaused ? 'SIMULATION PAUSED' : 'HELMINTHOSPORIUM ORYZAE PIPELINE'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default CNNVisualization3D;
