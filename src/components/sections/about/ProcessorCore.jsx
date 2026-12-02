import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Helper to create a rounded rectangle Shape in XZ/XY plane.
 */
const createRoundedRectShape = (width, height, radius) => {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
};

/**
 * Create a high-resolution etched </> CPU lid texture (color + emissive mask).
 */
const createCpuLidTextures = () => {
  const size = 512;
  const diffuseCanvas = document.createElement('canvas');
  diffuseCanvas.width = size;
  diffuseCanvas.height = size;
  const dCtx = diffuseCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = size;
  emissiveCanvas.height = size;
  const eCtx = emissiveCanvas.getContext('2d');

  // Brushed charcoal metallic lid background
  const grad = dCtx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#2a1d19');
  grad.addColorStop(0.5, '#191210');
  grad.addColorStop(1, '#100b0a');
  dCtx.fillStyle = grad;
  dCtx.fillRect(0, 0, size, size);

  // Subtle brushed metal micro-lines
  dCtx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
  dCtx.lineWidth = 1;
  for (let i = 0; i < size; i += 4) {
    dCtx.beginPath();
    dCtx.moveTo(0, i);
    dCtx.lineTo(size, i);
    dCtx.stroke();
  }

  // Subtle inner chamfer bevel frame
  const drawFrame = (ctx, stroke, lw) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    const pad = 42;
    const r = 36;
    ctx.beginPath();
    ctx.roundRect(pad, pad, size - pad * 2, size - pad * 2, r);
    ctx.stroke();
  };
  drawFrame(dCtx, 'rgba(255, 106, 0, 0.35)', 4);

  // Black base on emissive map
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, size, size);

  // Glowing rounded pill frame in the center + upright </> symbol inside 45° diamond chip
  const drawCenterSymbol = (ctx, strokeColor, glowColor, isEmissive) => {
    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = isEmissive ? 22 : 14;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = isEmissive ? 6 : 4;

    // Rotate glyph assembly +45deg clockwise on canvas to counter +45deg Y chip rotation so </> reads upright toward viewer
    ctx.translate(size / 2, size / 2);
    ctx.rotate(Math.PI / 4);

    // Inner glowing badge ring
    ctx.beginPath();
    ctx.roundRect(-108, -74, 216, 148, 30);
    ctx.stroke();

    // </> geometric code glyph
    ctx.fillStyle = isEmissive ? '#ff6a00' : '#ff984d';
    ctx.font = '800 90px "Plus Jakarta Sans", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('</>', 0, 4);
    ctx.restore();
  };

  drawCenterSymbol(dCtx, '#ff6a00', '#ff5500', false);
  drawCenterSymbol(eCtx, '#ff5500', '#ff6a00', true);
  drawFrame(eCtx, 'rgba(255, 85, 0, 0.45)', 3);

  const map = new THREE.CanvasTexture(diffuseCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 4;

  return { map, emissiveMap };
};

/**
 * Generates radial L-shaped motherboard traces around the CPU socket.
 */
const buildMotherboardTraces = () => {
  const traces = [];
  const pinsPerSide = 9;
  const socketRadius = 1.05;
  const span = 1.56;

  // Helper to sample points along a polyline for particle animation
  const makePolyline = (pts, phaseOffset) => {
    const vectors = pts.map(([x, z]) => new THREE.Vector3(x, -1.035, z));
    let totalLen = 0;
    const segLens = [];
    for (let i = 0; i < vectors.length - 1; i++) {
      const l = vectors[i].distanceTo(vectors[i + 1]);
      segLens.push(l);
      totalLen += l;
    }
    return { vectors, segLens, totalLen, phaseOffset };
  };

  // Emit radial L-shaped traces on all 4 sides
  for (let side = 0; side < 4; side++) {
    const baseAngle = (side * Math.PI) / 2;
    const cosA = Math.cos(baseAngle);
    const sinA = Math.sin(baseAngle);

    const rotPoint = (lx, lz) => [
      lx * cosA - lz * sinA,
      lx * sinA + lz * cosA,
    ];

    for (let i = 0; i < pinsPerSide; i++) {
      const offset = -span / 2 + (i / (pinsPerSide - 1)) * span;
      const spread = (i - (pinsPerSide - 1) / 2) * 0.14;
      const d1 = socketRadius + 0.25 + (i % 3) * 0.14;
      const d2 = d1 + 0.85 + ((i * 7) % 5) * 0.22;

      const pts = [
        rotPoint(offset, socketRadius),
        rotPoint(offset, d1),
        rotPoint(offset + spread, d1 + Math.abs(spread) * 0.8 + 0.12),
        rotPoint(offset + spread * 1.4, d2),
      ];
      traces.push(makePolyline(pts, (side * 0.23 + i * 0.11) % 1));
    }
  }

  return traces;
};

/**
 * CPU Core, Motherboard, Circuit Traces & Animated Energy Pulses
 *
 * Cycle timing (shared 0..1 loop):
 * - 0.00..0.22: CPU core surges with warm orange light
 * - 0.08..0.40: Circuit pulses radiate across the motherboard traces
 */
const ProcessorCore = ({
  cycleTimeRef,
  hovered,
  onHoverChange,
  reducedMotion,
}) => {
  const cpuGroupRef = useRef(null);
  const pinsMeshRef = useRef(null);
  const smdMeshRef = useRef(null);
  const packetMeshRef = useRef(null);
  const lidMatRef = useRef(null);
  const coreRingMatRef = useRef(null);
  const pinMatRef = useRef(null);
  const traceMatRef = useRef(null);
  const coreLightRef = useRef(null);
  const traceLightRef = useRef(null);

  const lidTextures = useMemo(() => createCpuLidTextures(), []);

  // Chamfered CPU metallic body + lid geometries
  const { bodyGeo, lidGeo, underGlowGeo } = useMemo(() => {
    const bodyShape = createRoundedRectShape(1.9, 1.9, 0.18);
    const bGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    bGeo.rotateX(-Math.PI / 2);

    const lidShape = createRoundedRectShape(1.62, 1.62, 0.15);
    const lGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
    });
    lGeo.rotateX(-Math.PI / 2);

    const gShape = createRoundedRectShape(2.04, 2.04, 0.22);
    const uGeo = new THREE.ExtrudeGeometry(gShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    uGeo.rotateX(-Math.PI / 2);

    return { bodyGeo: bGeo, lidGeo: lGeo, underGlowGeo: uGeo };
  }, []);

  // Normalize lid UVs cleanly onto the top face for crisp </> alignment
  const lidTopGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1.56, 1.56);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const traces = useMemo(() => buildMotherboardTraces(), []);

  // Merged LineSegments geometry for all motherboard traces (single draw call!)
  const traceLineGeo = useMemo(() => {
    const positions = [];
    traces.forEach(({ vectors }) => {
      for (let i = 0; i < vectors.length - 1; i++) {
        positions.push(
          vectors[i].x,
          vectors[i].y,
          vectors[i].z,
          vectors[i + 1].x,
          vectors[i + 1].y,
          vectors[i + 1].z
        );
      }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    return geo;
  }, [traces]);

  // SMD components positioned symmetrically on the dark motherboard
  const smdPositions = useMemo(
    () => [
      [-2.15, -0.95, 1.35, 0.36, 0.16, 0.24, 0],
      [2.2, -0.95, -1.25, 0.38, 0.18, 0.26, 0.15],
      [-2.35, -0.96, -1.3, 0.28, 0.14, 0.4, -0.1],
      [2.05, -0.95, 1.48, 0.32, 0.17, 0.32, 0.08],
      [-1.55, -0.97, 2.0, 0.22, 0.12, 0.22, 0],
      [1.65, -0.97, -1.95, 0.22, 0.12, 0.22, 0],
    ],
    []
  );

  // Reusable scratch objects for zero GC pressure in useFrame
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const scratchVec = useMemo(() => new THREE.Vector3(), []);

  // Populate static instanced CPU pins (64 metallic glowing pins around 4 sides)
  useEffect(() => {
    if (!pinsMeshRef.current) return;
    const perSide = 16;
    const span = 1.66;
    const dist = 1.05;
    let idx = 0;

    for (let s = 0; s < 4; s++) {
      for (let p = 0; p < perSide; p++) {
        const t = -span / 2 + (p / (perSide - 1)) * span;
        let x = 0;
        let z = 0;
        let ry = 0;
        if (s === 0) {
          x = t;
          z = dist;
        } else if (s === 1) {
          x = t;
          z = -dist;
        } else if (s === 2) {
          x = dist;
          z = t;
          ry = Math.PI / 2;
        } else {
          x = -dist;
          z = t;
          ry = Math.PI / 2;
        }
        dummy.position.set(x, -0.97, z);
        dummy.rotation.set(0, ry, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pinsMeshRef.current.setMatrixAt(idx++, dummy.matrix);
      }
    }
    pinsMeshRef.current.instanceMatrix.needsUpdate = true;

    if (smdMeshRef.current) {
      smdPositions.forEach(([sx, sy, sz, w, h, d, ry], i) => {
        dummy.position.set(sx, sy, sz);
        dummy.rotation.set(0, ry, 0);
        dummy.scale.set(w, h, d);
        dummy.updateMatrix();
        smdMeshRef.current.setMatrixAt(i, dummy.matrix);
      });
      smdMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [dummy, smdPositions]);

  // Cleanup GPU resources on unmount
  useEffect(() => {
    return () => {
      lidTextures.map.dispose();
      lidTextures.emissiveMap.dispose();
      bodyGeo.dispose();
      lidGeo.dispose();
      underGlowGeo.dispose();
      lidTopGeo.dispose();
      traceLineGeo.dispose();
    };
  }, [lidTextures, bodyGeo, lidGeo, underGlowGeo, lidTopGeo, traceLineGeo]);

  // Smooth raised-cosine circular pulse helper on normalized cycle u in [0, 1)
  const circularPulse = (u, center, halfWidth) => {
    let diff = Math.abs(u - center);
    if (diff > 0.5) diff = 1 - diff;
    if (diff >= halfWidth) return 0;
    return 0.5 * (1 + Math.cos((diff / halfWidth) * Math.PI));
  };

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const u = cycleTimeRef.current;

    // 1. CPU Core surge at cycle start (0.04..0.24) + end ripple (0.94)
    const coreSurge = circularPulse(u, 0.1, 0.16) + 0.35 * circularPulse(u, 0.94, 0.1);
    const circuitWave = circularPulse(u, 0.22, 0.18);
    const hoverBoost = hovered ? 0.85 : 0;

    // Gentle core breathing
    const breath = reducedMotion ? 1 : 0.88 + 0.12 * Math.sin(t * 2.2);

    if (lidMatRef.current) {
      lidMatRef.current.emissiveIntensity = (1.1 + coreSurge * 1.45 + hoverBoost) * breath;
    }
    if (coreRingMatRef.current) {
      coreRingMatRef.current.emissiveIntensity = (1.35 + coreSurge * 1.6 + hoverBoost) * breath;
    }
    if (pinMatRef.current) {
      pinMatRef.current.emissiveIntensity = 0.8 + circuitWave * 1.2 + hoverBoost * 0.7;
    }
    if (traceMatRef.current) {
      traceMatRef.current.opacity = 0.32 + circuitWave * 0.45 + hoverBoost * 0.18;
    }
    if (coreLightRef.current) {
      coreLightRef.current.intensity = (3.4 + coreSurge * 3.8 + hoverBoost * 2.2) * breath;
    }
    if (traceLightRef.current) {
      traceLightRef.current.intensity = 1.2 + circuitWave * 2.1;
    }

    // Animate traveling energy beads outward along the 36 motherboard circuit traces
    if (packetMeshRef.current && !reducedMotion) {
      traces.forEach((trace, idx) => {
        // Staggered progress synced slightly ahead/with circuit wave
        const rawProgress = (u * 1.35 + trace.phaseOffset * 0.65) % 1;
        const dist = rawProgress * trace.totalLen;

        // Walk polyline segments cleanly without allocations
        let remaining = dist;
        let segIdx = 0;
        while (segIdx < trace.segLens.length - 1 && remaining > trace.segLens[segIdx]) {
          remaining -= trace.segLens[segIdx];
          segIdx++;
        }
        const segLen = trace.segLens[segIdx] || 1;
        const alpha = Math.min(1, Math.max(0, remaining / segLen));
        scratchVec.lerpVectors(trace.vectors[segIdx], trace.vectors[segIdx + 1], alpha);

        // Fade particle cleanly at start/end of trace
        const fade = Math.sin(rawProgress * Math.PI);
        const s = (0.65 + circuitWave * 0.45) * (0.25 + 0.75 * fade);

        dummy.position.set(scratchVec.x, -1.015, scratchVec.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(s, s * 0.6, s);
        dummy.updateMatrix();
        packetMeshRef.current.setMatrixAt(idx, dummy.matrix);
      });
      packetMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group
      ref={cpuGroupRef}
      position={[0, -0.56, 0.12]}
      rotation={[0, Math.PI / 4, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverChange?.(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHoverChange?.(false);
      }}
    >
      {/* Motherboard dark carbon substrate */}
      <mesh position={[0, -1.06, 0]} receiveShadow>
        <boxGeometry args={[9.2, 0.04, 7.6]} />
        <meshStandardMaterial
          color="#100908"
          metalness={0.65}
          roughness={0.42}
        />
      </mesh>

      {/* Subtle radial PCB grid plate directly beneath the processor */}
      <mesh position={[0, -1.038, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.08, 3.8, 64]} />
        <meshBasicMaterial
          color="#FF5500"
          transparent
          opacity={0.055}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Glowing motherboard radial circuit traces */}
      <lineSegments geometry={traceLineGeo}>
        <lineBasicMaterial
          ref={traceMatRef}
          color="#FF6A00"
          transparent
          opacity={0.45}
        />
      </lineSegments>

      {/* Traveling light beads along every motherboard circuit */}
      <instancedMesh
        ref={packetMeshRef}
        args={[null, null, traces.length]}
      >
        <sphereGeometry args={[0.036, 8, 8]} />
        <meshBasicMaterial color="#FFB066" />
      </instancedMesh>

      {/* Surface-mounted capacitors / chips around CPU socket */}
      <instancedMesh ref={smdMeshRef} args={[null, null, smdPositions.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#1f1411" metalness={0.75} roughness={0.28} />
      </instancedMesh>

      {/* Magma glowing socket underglow rim beneath CPU package */}
      <mesh geometry={underGlowGeo} position={[0, -1.02, 0]}>
        <meshStandardMaterial
          color="#FF5500"
          emissive="#FF5500"
          emissiveIntensity={1.9}
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>

      {/* 64 Metallic Gold/Orange Socket Pins around perimeter */}
      <instancedMesh ref={pinsMeshRef} args={[null, null, 64]}>
        <boxGeometry args={[0.042, 0.055, 0.14]} />
        <meshStandardMaterial
          ref={pinMatRef}
          color="#FF8A33"
          emissive="#FF5500"
          emissiveIntensity={1.2}
          metalness={0.85}
          roughness={0.2}
        />
      </instancedMesh>

      {/* Metallic CPU Substrate Housing */}
      <mesh geometry={bodyGeo} position={[0, -0.96, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          color="#241714"
          metalness={0.86}
          roughness={0.24}
        />
      </mesh>

      {/* Orange Neon Core Collar Ring */}
      <mesh position={[0, -0.82, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.78, 0.87, 32]} />
        <meshStandardMaterial
          ref={coreRingMatRef}
          color="#FF6A00"
          emissive="#FF5500"
          emissiveIntensity={1.5}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Brushed Metallic CPU Heat Spreader (IHS Lid) */}
      <mesh geometry={lidGeo} position={[0, -0.80, 0]}>
        <meshStandardMaterial
          color="#1d1310"
          metalness={0.88}
          roughness={0.2}
        />
      </mesh>

      {/* Etched glowing </> Top Plate */}
      <mesh geometry={lidTopGeo} position={[0, -0.71, 0]}>
        <meshStandardMaterial
          ref={lidMatRef}
          map={lidTextures.map}
          emissiveMap={lidTextures.emissiveMap}
          emissive="#FF5500"
          emissiveIntensity={1.5}
          metalness={0.72}
          roughness={0.26}
        />
      </mesh>

      {/* Primary CPU Core PointLight radiating onto layers and PCB */}
      <pointLight
        ref={coreLightRef}
        position={[0, -0.25, 0]}
        color="#FF5500"
        intensity={4.5}
        distance={7}
        decay={1.8}
      />

      {/* Low rim fill light illuminating motherboard pins & traces */}
      <pointLight
        ref={traceLightRef}
        position={[0, -0.88, 1.35]}
        color="#FF7A1A"
        intensity={1.8}
        distance={5.5}
        decay={2}
      />
    </group>
  );
};

export default ProcessorCore;
