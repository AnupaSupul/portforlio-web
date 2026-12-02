import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Layers, Sparkles, Cpu, Database, Cloud, Code, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import ProcessorCore from './ProcessorCore';
import ArchitectureLayer from './ArchitectureLayer';

const CYCLE_SECONDS = 5.6;

/**
 * Layer configurations for both Builder (Full-Stack) and Researcher modes.
 */
const LAYER_DATA = {
  builder: [
    {
      id: 'layer-ui',
      layout: 'single',
      badge: 'UI',
      badgeVariant: 'orange',
      title: 'Client Interaction Layer',
      techs: ['React.js', 'Next.js', 'Tailwind CSS', 'SPAs'],
      icon: 'window',
      baseY: 1.84,
      width: 4.05,
      depth: 1.62,
      tiltX: -1.12,
      pulseCenter: 0.80,
      floatPhase: 0.0,
      highlights: ['React.js', 'Next.js', 'Tailwind CSS', 'Responsive SPAs'],
      role: 'Component-driven frontend architecture & motion systems',
    },
    {
      id: 'layer-api',
      layout: 'single',
      badge: 'API',
      badgeVariant: 'light',
      title: 'Application & Services Layer',
      techs: ['Node.js', 'Express.js', 'Spring Boot', 'FastAPI'],
      icon: 'layers',
      baseY: 0.74,
      width: 4.34,
      depth: 1.68,
      tiltX: -1.14,
      pulseCenter: 0.60,
      floatPhase: 1.4,
      highlights: ['Node.js', 'Express.js', 'Spring Boot', 'FastAPI'],
      role: 'RESTful microservices, enterprise controllers & async AI APIs',
    },
    {
      id: 'layer-data',
      layout: 'split',
      badge: 'DATA',
      title: 'Data Storage & Cloud Infrastructure',
      leftBlock: {
        title: 'Data Storage',
        icon: 'database',
        techs: ['MySQL', 'MongoDB', 'ChromaDB'],
      },
      rightBlock: {
        title: 'Cloud Infrastructure',
        icon: 'cloud',
        techs: ['Docker', 'AWS (EC2, S3)'],
      },
      baseY: -0.38,
      width: 4.65,
      depth: 1.74,
      tiltX: -1.16,
      pulseCenter: 0.40,
      floatPhase: 2.7,
      highlights: ['MySQL', 'MongoDB', 'ChromaDB', 'Docker', 'AWS (EC2, S3)'],
      role: 'Relational SQL, document stores, vector embeddings & cloud compute',
    },
  ],
  researcher: [
    {
      id: 'layer-output',
      layout: 'single',
      badge: 'RAG',
      badgeVariant: 'orange',
      title: 'Domain AI & Research Outputs',
      techs: ['Disease Classification', 'Legal RAG', 'APSURS & RITSCON'],
      icon: 'layers',
      baseY: 1.84,
      width: 4.05,
      depth: 1.62,
      tiltX: -1.12,
      pulseCenter: 0.80,
      floatPhase: 0.0,
      highlights: ['Brown Spot Diagnosis', 'ChromaDB Legal RAG', 'APSURS', 'RITSCON'],
      role: 'Evidence-grounded statutory answers & validated pathology metrics',
    },
    {
      id: 'layer-model',
      layout: 'single',
      badge: 'CNN',
      badgeVariant: 'light',
      title: 'Deep Convolutional & Vector Core',
      techs: ['VGG16 / VGG19', '95.27% Val Acc', 'Dense Embeddings'],
      icon: 'cpu',
      baseY: 0.74,
      width: 4.34,
      depth: 1.68,
      tiltX: -1.14,
      pulseCenter: 0.60,
      floatPhase: 1.4,
      highlights: ['VGG16', 'VGG19', 'Transfer Learning', 'ChromaDB Vector Index'],
      role: 'Deep feature extraction & semantic similarity indexing',
    },
    {
      id: 'layer-input',
      layout: 'split',
      badge: 'DATA',
      title: 'Specimen Dataset & Preprocessing',
      leftBlock: {
        title: 'Specimen Input',
        icon: 'vision',
        techs: ['Rice Leaf', 'Brown Spot'],
      },
      rightBlock: {
        title: 'Training Stack',
        icon: 'cloud',
        techs: ['TensorFlow', 'Keras', 'Prep'],
      },
      baseY: -0.38,
      width: 4.65,
      depth: 1.74,
      tiltX: -1.16,
      pulseCenter: 0.40,
      floatPhase: 2.7,
      highlights: ['Rice Leaf Images', 'Brown Spot', 'TensorFlow', 'Keras', 'Preprocessing'],
      role: 'Field agricultural imaging, normalization & augmentation pipeline',
    },
  ],
};

/**
 * Checks basic WebGL availability without crashing SSR or headless contexts.
 */
const checkWebGLSupport = () => {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
    const ok = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
};

/**
 * Error Boundary protecting the React Three Fiber WebGL canvas.
 */
class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Vertical Fiber-Optic Power Conduits, Glowing Nodes & Ascending Energy Orbs connecting CPU -> Layer 03 -> 02 -> 01.
 */
const VerticalEnergyPaths = ({ cycleTimeRef, cpuHovered, reducedMotion }) => {
  const centerOrbRef = useRef(null);
  const leftOrbRef = useRef(null);
  const rightOrbRef = useRef(null);
  const centerBeamMatRef = useRef(null);
  const sideBeamMatRef = useRef(null);
  const packetLightRef = useRef(null);

  const conduitX = useMemo(() => [-1.45, 0, 1.45], []);
  const junctionY = useMemo(() => [-0.84, 0.18, 1.24], []);

  useFrame(() => {
    const u = cycleTimeRef.current;

    const travelPhase = ((u - 0.14 + 1) % 1) / 0.74;
    const isClimbing = travelPhase >= 0 && travelPhase <= 1;
    const smoothClimb = isClimbing ? THREE.MathUtils.smoothstep(travelPhase, 0, 1) : 0;
    const orbY = THREE.MathUtils.lerp(-1.26, 1.92, smoothClimb);
    const orbVisibility = isClimbing ? Math.sin(smoothClimb * Math.PI) : 0;

    if (centerOrbRef.current && !reducedMotion) {
      centerOrbRef.current.position.y = orbY;
      const s = 0.5 + orbVisibility * 0.95;
      centerOrbRef.current.scale.setScalar(s);
    }

    if (leftOrbRef.current && !reducedMotion) {
      const lag = Math.max(0, Math.min(1, smoothClimb * 1.06 - 0.04));
      leftOrbRef.current.position.y = THREE.MathUtils.lerp(-1.28, 1.82, lag);
      leftOrbRef.current.scale.setScalar(0.35 + orbVisibility * 0.72);
    }

    if (rightOrbRef.current && !reducedMotion) {
      const lead = Math.max(0, Math.min(1, smoothClimb * 1.04));
      rightOrbRef.current.position.y = THREE.MathUtils.lerp(-1.28, 1.82, lead);
      rightOrbRef.current.scale.setScalar(0.35 + orbVisibility * 0.72);
    }

    if (packetLightRef.current) {
      packetLightRef.current.position.y = orbY;
      packetLightRef.current.intensity = orbVisibility * (cpuHovered ? 4.4 : 3.0);
    }

    if (centerBeamMatRef.current) {
      centerBeamMatRef.current.opacity = 0.35 + orbVisibility * 0.55 + (cpuHovered ? 0.15 : 0);
    }
    if (sideBeamMatRef.current) {
      sideBeamMatRef.current.opacity = 0.22 + orbVisibility * 0.35;
    }
  });

  return (
    <group>
      {/* Glowing vertical core bus pillars spanning diamond CPU -> Layer 03 -> 02 -> 01 */}
      {conduitX.map((x, idx) => (
        <mesh
          key={x}
          position={[x, idx === 1 ? 0.34 : 0.28, idx === 1 ? -0.16 : -0.22]}
        >
          <cylinderGeometry args={[idx === 1 ? 0.028 : 0.015, idx === 1 ? 0.042 : 0.02, idx === 1 ? 3.25 : 3.15, 10]} />
          <meshBasicMaterial
            ref={idx === 1 ? centerBeamMatRef : sideBeamMatRef}
            color={idx === 1 ? '#FF8A33' : '#FF5500'}
            transparent
            opacity={idx === 1 ? 0.52 : 0.28}
          />
        </mesh>
      ))}

      {/* Luminous junction relay nodes in the open vertical gaps between platters */}
      {junctionY.map((jy) => (
        <mesh key={jy} position={[0, jy, -0.16]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshBasicMaterial color="#FFB870" transparent opacity={0.8} />
        </mesh>
      ))}

      {/* Ascending Primary Energy Core Packet */}
      <mesh ref={centerOrbRef} position={[0, -1.2, -0.16]}>
        <sphereGeometry args={[0.105, 14, 14]} />
        <meshBasicMaterial color="#FFD09E" transparent opacity={0.96} />
      </mesh>

      {/* Side Bus Synchronization Pulses */}
      <mesh ref={leftOrbRef} position={[-1.45, -1.2, -0.22]}>
        <sphereGeometry args={[0.06, 10, 10]} />
        <meshBasicMaterial color="#FF8A33" transparent opacity={0.85} />
      </mesh>
      <mesh ref={rightOrbRef} position={[1.45, -1.2, -0.22]}>
        <sphereGeometry args={[0.06, 10, 10]} />
        <meshBasicMaterial color="#FF8A33" transparent opacity={0.85} />
      </mesh>

      {/* Moving point light riding up the energy spine illuminating platters sequentially */}
      <pointLight
        ref={packetLightRef}
        position={[0, 0, 0.28]}
        color="#FF7A1A"
        intensity={2.2}
        distance={3.6}
        decay={2}
      />
    </group>
  );
};

/**
 * Lightweight instanced rising ambient embers around the processor architecture.
 */
const AmbientSparks = ({ count, reducedMotion }) => {
  const meshRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: (Math.sin(i * 12.9898) * 0.5) * 5.0,
        z: (Math.cos(i * 78.233) * 0.5) * 3.0,
        yOffset: (i / count) * 3.8,
        speed: 0.14 + (i % 7) * 0.035,
        scale: 0.45 + (i % 4) * 0.22,
        wobble: i * 0.7,
      });
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = reducedMotion ? 0 : state.clock.getElapsedTime();

    particles.forEach((p, idx) => {
      const y = -1.35 + ((p.yOffset + t * p.speed) % 3.85);
      const fade = Math.sin(((y + 1.35) / 3.85) * Math.PI);
      const s = p.scale * fade;

      dummy.position.set(
        p.x + Math.sin(t * 0.9 + p.wobble) * 0.08,
        y,
        p.z + Math.cos(t * 0.8 + p.wobble) * 0.06
      );
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(idx, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <sphereGeometry args={[0.022, 6, 6]} />
      <meshBasicMaterial color="#FF9248" transparent opacity={0.75} />
    </instancedMesh>
  );
};

/**
 * Inner R3F 3D Scene for Desktop / Tablet managing continuous 3D platters + CPU loop.
 */
const ProcessorSceneContent = ({
  layers,
  pointerRef,
  hoveredLayerId,
  selectedLayerId,
  onHoverLayer,
  onSelectLayer,
  cpuHovered,
  onCpuHover,
  isMobile,
  reducedMotion,
}) => {
  const rigRef = useRef(null);
  const cycleTimeRef = useRef(0);
  const { size, camera } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const responsiveScale = aspect < 1.0 ? Math.min(0.92, Math.max(0.64, aspect * 0.86)) : 0.92;

  useEffect(() => {
    const targetZ = aspect < 1.0 ? 7.4 : 6.25;
    camera.position.set(0, aspect < 1.0 ? 2.25 : 2.08, targetZ);
    camera.lookAt(0, 0.22, 0);
    camera.updateProjectionMatrix();
  }, [aspect, camera]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (!reducedMotion) {
      cycleTimeRef.current = (t % CYCLE_SECONDS) / CYCLE_SECONDS;
    } else {
      cycleTimeRef.current = 0.5;
    }

    if (rigRef.current) {
      const targetRotY = reducedMotion
        ? 0
        : pointerRef.current.x * 0.14 + Math.sin(t * 0.35) * 0.035;
      const targetRotX = reducedMotion
        ? 0.06
        : 0.08 + pointerRef.current.y * 0.055;

      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        targetRotY,
        1 - Math.exp(-5 * dt)
      );
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        targetRotX,
        1 - Math.exp(-5 * dt)
      );
    }
  });

  return (
    <>
      <color attach="background" args={['#100B0A']} />
      <fog attach="fog" args={['#100B0A', 7.2, 15.0]} />

      {/* Studio lighting calibrated for metallic diamond CPU & frosted translucent 3D platters */}
      <ambientLight intensity={0.95} color="#3B1A0E" />
      <directionalLight position={[2.5, 6.0, 4.5]} intensity={1.45} color="#FFE4D2" />
      <directionalLight position={[-3.5, 2.5, -2.5]} intensity={1.85} color="#FF5500" />
      <pointLight position={[0, 3.6, 3.2]} intensity={1.3} color="#FF9F66" distance={9} />

      <Environment resolution={64}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#FF6A00"
          position={[0, 4, 2]}
          scale={[6, 1.5, 1]}
          rotation={[Math.PI / 3, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.7}
          color="#FFF2E6"
          position={[-4, 2, 3]}
          scale={[3, 4, 1]}
          rotation={[0, Math.PI / 4, 0]}
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          color="#FF5500"
          position={[4, 1, -2]}
          scale={[3, 3, 1]}
          rotation={[0, -Math.PI / 3, 0]}
        />
      </Environment>

      <group ref={rigRef} position={[0, aspect < 1.0 ? 0.04 : -0.1, 0]} scale={responsiveScale}>
        <ProcessorCore
          cycleTimeRef={cycleTimeRef}
          hovered={cpuHovered}
          onHoverChange={onCpuHover}
          reducedMotion={reducedMotion}
        />

        <VerticalEnergyPaths
          cycleTimeRef={cycleTimeRef}
          cpuHovered={cpuHovered}
          reducedMotion={reducedMotion}
        />

        <AmbientSparks count={isMobile ? 34 : 72} reducedMotion={reducedMotion} />

        {layers.map((layer) => (
          <ArchitectureLayer
            key={layer.id}
            config={layer}
            baseY={layer.baseY}
            width={layer.width}
            depth={layer.depth}
            tiltX={layer.tiltX}
            pulseCenter={layer.pulseCenter}
            floatPhase={layer.floatPhase}
            cycleTimeRef={cycleTimeRef}
            isHovered={hoveredLayerId === layer.id}
            isSelected={selectedLayerId === layer.id}
            onHover={onHoverLayer}
            onSelect={onSelectLayer}
            reducedMotion={reducedMotion}
          />
        ))}
      </group>
    </>
  );
};

/**
 * Mobile-Tailored Interactive 3D-Perspective Layered Glass Stack + Animated Diamond CPU Core
 * Ensures zero text cutoff, generous readable proportions, and smooth continuous upward energy flow on small screens.
 */
const MobileProcessorArchitecture = ({
  layers,
  activeDimension,
  selectedLayerId,
  onSelectLayer,
  reducedMotion,
}) => {
  return (
    <div className="relative flex flex-col justify-between gap-2.5 px-3.5 py-3 flex-1">
      {/* Continuous glowing vertical spine behind mobile glass platters */}
      <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-6 bottom-20 w-[2px] bg-gradient-to-t from-[#FF5500] via-[#FF7A1A]/75 to-[#FF5500]/25 overflow-hidden">
        {!reducedMotion && (
          <motion.div
            animate={{ y: ['110%', '-25%'] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="w-full h-14 bg-gradient-to-t from-transparent via-[#FFD09E] to-white shadow-[0_0_12px_#FF7A1A]"
          />
        )}
      </div>

      {/* 3 Floating Perspective Glass Platters stacked vertically */}
      <div className="space-y-3 relative z-10" style={{ perspective: '900px' }}>
        {layers.map((layer, index) => {
          const isSelected = selectedLayerId === layer.id;
          const pulseDelay = (layers.length - 1 - index) * 0.75;

          return (
            <motion.button
              type="button"
              key={`${activeDimension}-${layer.id}`}
              onClick={() => onSelectLayer(layer.id)}
              initial={{ opacity: 0, y: 12 }}
              animate={{
                opacity: 1,
                y: reducedMotion ? 0 : [0, -3, 0],
              }}
              transition={{
                opacity: { duration: 0.3, delay: index * 0.06 },
                y: { duration: 3.4 + index * 0.3, repeat: Infinity, ease: 'easeInOut', delay: index * 0.4 },
              }}
              style={{
                transform: 'rotateX(10deg)',
                transformStyle: 'preserve-3d',
              }}
              className={`w-full text-left rounded-2xl p-3.5 border transition-all backdrop-blur-md relative overflow-hidden ${
                isSelected
                  ? 'bg-gradient-to-br from-[#2B130B] to-[#1A0B06] border-[#FF6A00] shadow-[0_8px_28px_rgba(255,85,0,0.32)]'
                  : 'bg-gradient-to-br from-[#22100A]/95 to-[#160B07]/95 border-[#FF5500]/45 shadow-[0_6px_20px_rgba(0,0,0,0.45)]'
              }`}
            >
              {/* Synchronized bottom-to-top energy highlight sheen */}
              {!reducedMotion && (
                <motion.div
                  animate={{ opacity: [0.12, 0.55, 0.12] }}
                  transition={{ duration: 2.8, repeat: Infinity, delay: pulseDelay, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-[#FF7A1A] to-transparent"
                />
              )}

              {layer.layout === 'split' ? (
                <div className="grid grid-cols-2 gap-3 relative z-10">
                  <div className="flex items-start gap-2 pr-2 border-r border-[#FF5500]/25">
                    <div className="w-7 h-7 rounded-lg bg-[#FF5500]/20 border border-[#FF5500]/45 flex items-center justify-center text-[#FF7A1A] shrink-0 mt-0.5">
                      {layer.leftBlock.icon === 'vision' ? <Eye size={14} /> : <Database size={14} />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-white leading-tight">{layer.leftBlock.title}</div>
                      <div className="text-[10px] font-mono text-orange-200/80 mt-0.5 leading-snug">
                        {layer.leftBlock.techs.join(' • ')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#FF5500]/20 border border-[#FF5500]/45 flex items-center justify-center text-[#FF7A1A] shrink-0 mt-0.5">
                      <Cloud size={14} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-white leading-tight">{layer.rightBlock.title}</div>
                      <div className="text-[10px] font-mono text-orange-200/80 mt-0.5 leading-snug">
                        {layer.rightBlock.techs.join(' • ')}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2.5 relative z-10">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono font-black text-[11px] shrink-0 shadow-md ${
                        layer.badgeVariant === 'light'
                          ? 'bg-orange-50 text-[#FF5500] shadow-white/10'
                          : 'bg-[#FF5500] text-white shadow-[#FF5500]/40'
                      }`}
                    >
                      {layer.badge}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white leading-tight">{layer.title}</div>
                      <div className="text-[10px] font-mono text-orange-200/85 mt-0.5 leading-snug">
                        {layer.techs.join(' • ')}
                      </div>
                    </div>
                  </div>
                  <Code size={15} className="text-[#FF6A00] shrink-0" />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Compact Diamond CPU Core & Animated Circuit Base for Mobile */}
      <div className="relative z-10 mt-2 pt-3 pb-1 flex flex-col items-center">
        {/* Radial SVG PCB traces beneath CPU */}
        <svg className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-24 opacity-60" viewBox="0 0 320 96" fill="none">
          <path d="M160 44 L80 44 L45 78 M160 44 L240 44 L275 78 M160 44 L105 88 M160 44 L215 88" stroke="#FF5500" strokeWidth="1.2" strokeOpacity="0.65" />
          <path d="M130 56 L55 56 L22 86 M190 56 L265 56 L298 86" stroke="#FF7A1A" strokeWidth="1" strokeOpacity="0.45" />
        </svg>

        {/* Isometric Diamond CPU Package */}
        <motion.div
          animate={reducedMotion ? undefined : { boxShadow: ['0 0 18px rgba(255,85,0,0.35)', '0 0 36px rgba(255,106,0,0.75)', '0 0 18px rgba(255,85,0,0.35)'] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transform: 'perspective(500px) rotateX(48deg) rotateZ(45deg)' }}
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2B1B17] to-[#120A08] border-2 border-[#FF6A00] flex items-center justify-center relative"
        >
          <div
            style={{ transform: 'rotateZ(-45deg)' }}
            className="px-2 py-0.5 rounded-md border border-[#FF6A00]/80 bg-[#1B0D08] text-[#FF7A1A] font-mono font-black text-xs shadow-[0_0_12px_rgba(255,85,0,0.6)]"
          >
            &lt;/&gt;
          </div>
        </motion.div>
        <div className="text-[10px] font-mono text-orange-300/85 font-semibold tracking-wider uppercase mt-2">
          {activeDimension === 'builder' ? 'Full-Stack Compute Core' : 'Neural & RAG Core'}
        </div>
      </div>
    </div>
  );
};

/**
 * Interactive 3D Full-Stack Computing Architecture Panel
 * Renders true WebGL Three.js 3D Horizontal Glass Platters on Desktop/Tablet,
 * and a dedicated readable 3D-perspective interactive layer stack on Mobile.
 */
const FullStackProcessor3D = ({
  activeDimension = 'builder',
  pulseTrigger = 0,
}) => {
  const containerRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [hoveredLayerId, setHoveredLayerId] = useState(null);
  const [selectedLayerId, setSelectedLayerId] = useState(null);
  const [cpuHovered, setCpuHovered] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [webglReady, setWebglReady] = useState(() => checkWebGLSupport());

  const layers = useMemo(() => LAYER_DATA[activeDimension] || LAYER_DATA.builder, [activeDimension]);

  useEffect(() => {
    if (pulseTrigger > 0) {
      const t1 = setTimeout(() => setCpuHovered(true), 0);
      const t2 = setTimeout(() => setCpuHovered(false), 950);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    return undefined;
  }, [pulseTrigger]);

  useEffect(() => {
    const t = setTimeout(() => {
      setSelectedLayerId(null);
      setHoveredLayerId(null);
    }, 0);
    return () => clearTimeout(t);
  }, [activeDimension]);

  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', checkViewport);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMqChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMqChange);

    let observer;
    if (containerRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          setIsInView(entry.isIntersecting);
        },
        { rootMargin: '140px' }
      );
      observer.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', checkViewport);
      mq.removeEventListener('change', onMqChange);
      observer?.disconnect();
    };
  }, []);

  const handlePointerMove = (e) => {
    if (!containerRef.current || isMobile) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;
  };

  const handlePointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
    setHoveredLayerId(null);
    setCpuHovered(false);
    document.body.style.cursor = 'auto';
  };

  const inspectedLayer = useMemo(() => {
    const targetId = hoveredLayerId || selectedLayerId;
    return layers.find((l) => l.id === targetId) || null;
  }, [layers, hoveredLayerId, selectedLayerId]);

  const mobileOrFallbackUI = (
    <MobileProcessorArchitecture
      layers={layers}
      activeDimension={activeDimension}
      selectedLayerId={selectedLayerId}
      onSelectLayer={(id) => setSelectedLayerId((prev) => (prev === id ? null : id))}
      reducedMotion={reducedMotion}
    />
  );

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative h-full lg:min-h-[650px] rounded-[28px] bg-gradient-to-b from-[#15100F] via-[#120C0A] to-[#1A0904] border border-[#FF5500]/65 shadow-[0_0_50px_rgba(255,85,0,0.16)] overflow-hidden flex flex-col justify-between group"
    >
      {/* Subtle perimeter neon corner reflections */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full bg-[#FF5500]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 left-1/2 -translate-x-1/2 w-[90%] h-32 rounded-full bg-[#FF5500]/25 blur-[70px]" />

      {/* Top Manifest Header Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-7 pt-4 sm:pt-5 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5500] shadow-[0_0_10px_#FF5500] animate-pulse shrink-0" />
          <AnimatePresence mode="wait">
            <motion.span
              key={activeDimension}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="text-xs sm:text-[13px] font-mono font-semibold text-orange-100/90 tracking-tight truncate"
            >
              {activeDimension === 'builder'
                ? 'fullstack-architecture.manifest'
                : 'ai-research-pipeline.manifest'}
            </motion.span>
          </AnimatePresence>
        </div>

        <motion.div
          key={`pill-${activeDimension}`}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 26 }}
          className="px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-gradient-to-r from-[#FF5500] to-[#FF6A00] text-white text-[10px] sm:text-[11px] font-mono font-black tracking-wider uppercase shadow-[0_0_22px_rgba(255,85,0,0.45)] flex items-center gap-1.5 shrink-0"
        >
          <Layers size={12} />
          <span>{activeDimension === 'builder' ? 'FULL-STACK ARCHITECTURE' : 'RESEARCH ARCHITECTURE'}</span>
        </motion.div>
      </div>

      {/* Main Stage: Real 3D WebGL Horizontal Platters & Diamond CPU across Desktop and Mobile (optimized per device) */}
      {!webglReady ? (
        mobileOrFallbackUI
      ) : (
        <div className="relative flex-1 w-full min-h-[370px] sm:min-h-[480px] lg:min-h-[510px]">
          <WebGLErrorBoundary fallback={mobileOrFallbackUI} onError={() => setWebglReady(false)}>
            <Suspense fallback={mobileOrFallbackUI}>
              <Canvas
                dpr={isMobile ? [1, 1.5] : [1, 2]}
                frameloop={isInView ? 'always' : 'demand'}
                camera={{ position: [0, isMobile ? 2.25 : 2.08, isMobile ? 7.4 : 6.25], fov: 42, near: 0.1, far: 35 }}
                gl={{
                  antialias: true,
                  alpha: false,
                  powerPreference: 'high-performance',
                }}
                onCreated={({ gl, camera }) => {
                  gl.toneMapping = THREE.ACESFilmicToneMapping;
                  gl.toneMappingExposure = 1.18;
                  camera.lookAt(0, 0.22, 0);
                }}
              >
                <ProcessorSceneContent
                  layers={layers}
                  pointerRef={pointerRef}
                  hoveredLayerId={hoveredLayerId}
                  selectedLayerId={selectedLayerId}
                  onHoverLayer={setHoveredLayerId}
                  onSelectLayer={(id) => setSelectedLayerId((prev) => (prev === id ? null : id))}
                  cpuHovered={cpuHovered}
                  onCpuHover={setCpuHovered}
                  isMobile={isMobile}
                  reducedMotion={reducedMotion}
                />
              </Canvas>
            </Suspense>
          </WebGLErrorBoundary>
        </div>
      )}

      {/* Interactive Layer Highlight Bar & Core Status HUD */}
      <div className="relative z-20 px-3.5 sm:px-6 pb-3.5 sm:pb-4 pt-1">
        <AnimatePresence mode="wait">
          {inspectedLayer ? (
            <motion.div
              key={inspectedLayer.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.22 }}
              className="rounded-2xl bg-[#1C100C]/90 border border-[#FF5500]/55 backdrop-blur-md px-3 sm:px-3.5 py-2 sm:py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-[0_0_24px_rgba(255,85,0,0.2)]"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-white flex items-center gap-1.5">
                  <Sparkles size={12} className="text-[#FF6A00] shrink-0" />
                  <span className="truncate">{inspectedLayer.title}</span>
                </div>
                <div className="text-[10px] text-orange-200/75 truncate">{inspectedLayer.role}</div>
              </div>
              <div className="flex flex-wrap gap-1.5 shrink-0">
                {inspectedLayer.highlights.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded-md bg-[#FF5500]/20 border border-[#FF5500]/45 text-[10px] font-mono text-orange-100 font-semibold"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="idle-hud"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl bg-[#150C09]/85 border border-[#FF5500]/25 backdrop-blur-sm px-3.5 py-2 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono"
            >
              <span className="text-orange-200/80 flex items-center gap-2 min-w-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="truncate">
                  {isMobile
                    ? 'TAP ANY LAYER TO INSPECT STACK'
                    : cpuHovered
                    ? 'COMPUTE CORE BOOSTED — SIGNAL OVERDRIVE'
                    : 'CONTINUOUS SIGNAL LOOP — HOVER ANY LAYER TO INSPECT'}
                </span>
              </span>
              <span className="text-[#FF6A00] font-bold shrink-0">
                3D WEBGL CORE
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default FullStackProcessor3D;
