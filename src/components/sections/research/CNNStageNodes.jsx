import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createRiceLeafTexture,
  createConvolutionPlaneTexture,
  createFeatureMapTexture,
  createPoolingTexture,
  createResultPanelTexture,
  createStageLabelTexture,
} from './cnnTextures';

const makeRoundedRectShape = (w, h, r) => {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const cr = Math.min(r, hw * 0.45, hh * 0.45);
  shape.moveTo(-hw + cr, -hh);
  shape.lineTo(hw - cr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  shape.lineTo(hw, hh - cr);
  shape.quadraticCurveTo(hw, hh, hw - cr, hh);
  shape.lineTo(-hw + cr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  shape.lineTo(-hw, -hh + cr);
  shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return shape;
};

const createChamferedPlinthShape = (w, d, chamfer = 0.42) => {
  const hw = w / 2;
  const hd = d / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + chamfer, -hd);
  shape.lineTo(hw - chamfer, -hd);
  shape.lineTo(hw, -hd + chamfer);
  shape.lineTo(hw, hd - chamfer);
  shape.lineTo(hw - chamfer, hd);
  shape.lineTo(-hw + chamfer, hd);
  shape.lineTo(-hw, hd - chamfer);
  shape.lineTo(-hw, -hd + chamfer);
  shape.closePath();
  return shape;
};

/**
 * Custom GLSL Fragment Shader for Stage 03 Feature Maps (evolving violet/orange CAM blobs & scan streak)
 * & Stage 02 Convolution (light scanning sweep across translucent glass layers).
 */
const FEATURE_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FEATURE_FRAGMENT = `
  uniform float uTime;
  uniform float uEnergy;
  uniform float uSeed;
  uniform float uIsFmap;
  uniform float uDim;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv;
    // Two slowly orbiting spatial activation foci matching evolving neural responses
    vec2 c1 = vec2(0.5 + 0.24 * sin(uTime * 0.65 + uSeed), 0.5 + 0.22 * cos(uTime * 0.52 + uSeed * 1.3));
    vec2 c2 = vec2(0.48 + 0.26 * cos(uTime * 0.48 + uSeed * 2.1), 0.52 + 0.24 * sin(uTime * 0.72 + uSeed * 0.7));

    float d1 = exp(-16.0 * dot(p - c1, p - c1));
    float d2 = exp(-20.0 * dot(p - c2, p - c2));

    // Travelling diagonal light sweep across surface
    float sweepPos = fract(uTime * 0.28 + uSeed * 0.17);
    float diag = (p.x * 0.65 + p.y * 0.35);
    float scanBand = exp(-85.0 * pow(diag - sweepPos, 2.0));

    vec3 orange = vec3(1.0, 0.42, 0.08);
    vec3 gold = vec3(1.0, 0.72, 0.28);
    vec3 violet = vec3(0.62, 0.28, 0.96);

    vec3 col = mix(violet * 0.45, orange * 1.15, clamp((d1 + d2 * 0.85) * uIsFmap, 0.0, 1.0));
    col += gold * d1 * d2 * 1.4 * uIsFmap;
    col += mix(violet, orange, 0.65) * scanBand * 0.85;

    float alpha = (0.08 + uEnergy * 0.42) * ((d1 + d2) * 0.7 * uIsFmap + scanBand * 0.95) * uDim;
    gl_FragColor = vec4(col * (0.65 + uEnergy * 0.95), clamp(alpha, 0.0, 0.78));
  }
`;

/**
 * Floating Stage Header Labels rendered via synchronous high-DPI CanvasTexture.
 */
const StageLabel = ({ title, subtitle, position = [0, 1.48, 0], isHighlighted, dimFactor = 1, scale = 1 }) => {
  const tex = useMemo(() => createStageLabelTexture(title, subtitle, false), [title, subtitle]);

  useEffect(() => {
    return () => tex.dispose();
  }, [tex]);

  return (
    <mesh position={position} scale={scale}>
      <planeGeometry args={[2.35, 0.62]} />
      <meshBasicMaterial
        map={tex}
        color={isHighlighted ? '#FFB380' : '#FFFFFF'}
        transparent
        opacity={0.96 * dimFactor}
        depthWrite={false}
      />
    </mesh>
  );
};

/**
 * Advanced Energy Flow Ribbons: 5 curved 3D strands + varied-size streaming particles & trailing sparks.
 */
export const EnergyRibbonFlow = ({
  startPos,
  endPos,
  ribbonKey,
  timelineStateRef,
  simTimeRef,
  activeHighlight = false,
  dimmed = false,
  particleCount = 20,
}) => {
  const particleMeshRef = useRef(null);
  const lineMatRefs = useRef([]);
  const chevronRefs = useRef([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const scratchPt = useMemo(() => new THREE.Vector3(), []);

  const { strands, strandGeometries, particleMeta } = useMemo(() => {
    const strandData = [];
    const geos = [];
    const numStrands = 5;

    for (let s = 0; s < numStrands; s++) {
      const spreadIdx = s - (numStrands - 1) / 2;
      const pts = [];
      const segments = 26;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const p = new THREE.Vector3().lerpVectors(
          new THREE.Vector3(...startPos),
          new THREE.Vector3(...endPos),
          t
        );
        const env = Math.sin(t * Math.PI);
        p.y += spreadIdx * 0.068 + Math.sin(t * Math.PI * 3 + spreadIdx * 0.45) * 0.085 * env;
        p.z += Math.sin(t * Math.PI * 2 + spreadIdx) * 0.055 * env;
        pts.push(p);
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
      strandData.push(curve);
      geos.push(lineGeo);
    }

    const meta = [];
    for (let i = 0; i < particleCount; i++) {
      meta.push({
        strandIdx: i % numStrands,
        phase: i / particleCount,
        speed: 0.46 + (i % 4) * 0.14,
        baseSize: i % 3 === 0 ? 1.25 : 0.72,
      });
    }

    return { strands: strandData, strandGeometries: geos, particleMeta: meta };
  }, [startPos, endPos, particleCount]);

  const midChevronX = useMemo(() => (startPos[0] + endPos[0]) / 2, [startPos, endPos]);
  const midChevronY = useMemo(() => (startPos[1] + endPos[1]) / 2, [startPos, endPos]);
  const midChevronZ = useMemo(() => (startPos[2] + endPos[2]) / 2 + 0.04, [startPos, endPos]);

  useEffect(() => {
    return () => {
      strandGeometries.forEach((g) => g.dispose());
    };
  }, [strandGeometries]);

  useFrame(() => {
    const t = simTimeRef.current;
    const level = timelineStateRef.current[ribbonKey] || 0;
    const boost = activeHighlight ? 0.55 : 0;
    const dimMul = dimmed ? 0.35 : 1;
    const energy = Math.min(1, level + boost);

    lineMatRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const centerWeight = 1 - Math.abs(idx - 2) * 0.15;
      mat.opacity = (0.14 + energy * 0.76) * centerWeight * dimMul;
    });

    chevronRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const wave = 0.35 + energy * 0.65 * (0.7 + 0.3 * Math.sin(t * 3 - idx * 0.9));
      mesh.material.opacity = wave * 0.75 * dimMul;
    });

    if (particleMeshRef.current) {
      for (let i = 0; i < particleMeta.length; i++) {
        const m = particleMeta[i];
        const u = (t * m.speed + m.phase) % 1;
        strands[m.strandIdx].getPointAt(u, scratchPt);
        const env = Math.sin(u * Math.PI);
        const s = m.baseSize * (0.38 + energy * 0.85) * (0.25 + 0.75 * env) * dimMul;

        dummy.position.copy(scratchPt);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        particleMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      particleMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {strandGeometries.map((geo, idx) => (
        <line key={idx} geometry={geo}>
          <lineBasicMaterial
            ref={(el) => {
              lineMatRefs.current[idx] = el;
            }}
            color={idx === 2 ? '#FFBD7D' : '#FF5500'}
            transparent
            opacity={0.35}
          />
        </line>
      ))}

      {/* Twin subtle illuminated directional guide chevrons floating inside energy flow */}
      {[-0.08, 0.08].map((dx, cIdx) => (
        <mesh
          key={cIdx}
          ref={(el) => {
            chevronRefs.current[cIdx] = el;
          }}
          position={[midChevronX + dx, midChevronY, midChevronZ]}
          rotation={[0, 0, -Math.PI / 2]}
        >
          <coneGeometry args={[0.042, 0.085, 3]} />
          <meshBasicMaterial color="#FFB26B" transparent opacity={0.55} />
        </mesh>
      ))}

      <instancedMesh ref={particleMeshRef} args={[null, null, particleCount]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshBasicMaterial color="#FFD6AA" transparent opacity={0.95} />
      </instancedMesh>
    </group>
  );
};

/**
 * Stage 01: Input Rice Leaf Floating Display Frame + Laser Specimen Scan + Outgoing Embers
 */
export const InputLeafStage = ({
  position,
  rotationY = 0.36,
  scale = 1,
  timelineStateRef,
  simTimeRef,
  isHighlighted,
  dimmed = false,
  onHover,
  onSelect,
  reducedMotion,
  labelPos = [0, 1.44, 0],
}) => {
  const groupRef = useRef(null);
  const rimMatRef = useRef(null);
  const frameLightRef = useRef(null);
  const leafMatRef = useRef(null);
  const scanBarRef = useRef(null);
  const outSparksRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const leafTex = useMemo(() => createRiceLeafTexture(), []);
  const badgeTex = useMemo(() => createStageLabelTexture('INPUT / RICE LEAF', '', true), []);
  const { rimGeo } = useMemo(() => {
    const shape = makeRoundedRectShape(1.94, 1.94, 0.14);
    const pts = shape.getPoints(36).map((p) => new THREE.Vector3(p.x, p.y, 0.04));
    pts.push(pts[0].clone());
    return { rimGeo: new THREE.BufferGeometry().setFromPoints(pts) };
  }, []);

  useEffect(() => {
    return () => {
      leafTex.dispose();
      badgeTex.dispose();
      rimGeo.dispose();
    };
  }, [leafTex, badgeTex, rimGeo]);

  useFrame(() => {
    const t = simTimeRef.current;
    const dimMul = dimmed ? 0.42 : 1;
    const energy = Math.min(1, (timelineStateRef.current.stage01 || 0) + (isHighlighted ? 0.6 : 0)) * dimMul;

    if (groupRef.current && !reducedMotion) {
      groupRef.current.position.y = Math.sin(t * 1.1) * 0.04;
      groupRef.current.rotation.y = rotationY + Math.sin(t * 0.7) * 0.025;
      groupRef.current.rotation.x = Math.cos(t * 0.6) * 0.015;
    }
    if (rimMatRef.current) {
      rimMatRef.current.opacity = (0.55 + energy * 0.45) * dimMul;
    }
    if (leafMatRef.current) {
      leafMatRef.current.emissiveIntensity = (0.08 + energy * 0.36) * dimMul;
      leafMatRef.current.opacity = dimmed ? 0.48 : 1;
    }
    if (frameLightRef.current) {
      frameLightRef.current.intensity = (0.65 + energy * 2.3) * dimMul;
    }
    if (scanBarRef.current) {
      scanBarRef.current.position.y = Math.sin(t * 1.55) * 0.82;
      scanBarRef.current.material.opacity = (0.18 + energy * 0.55) * dimMul;
    }
    if (outSparksRef.current && !reducedMotion) {
      for (let i = 0; i < 8; i++) {
        const u = (t * 0.55 + i / 8) % 1;
        const angle = (i / 8) * Math.PI * 2;
        dummy.position.set(
          0.9 + u * 0.45,
          Math.sin(angle + t) * 0.42,
          0.08 + Math.cos(angle) * 0.12
        );
        dummy.scale.setScalar((0.4 + energy * 0.8) * Math.sin(u * Math.PI));
        dummy.updateMatrix();
        outSparksRef.current.setMatrixAt(i, dummy.matrix);
      }
      outSparksRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group
      position={position}
      scale={scale}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover?.('stage01');
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onHover?.(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.('stage01');
      }}
    >
      <StageLabel title="Input Rice Leaf" position={labelPos} isHighlighted={isHighlighted} dimFactor={dimmed ? 0.45 : 1} />

      <group ref={groupRef} rotation={[0, rotationY, 0]}>
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[2.0, 2.0, 0.05]} />
          <meshPhysicalMaterial
            color="#1c110d"
            metalness={0.55}
            roughness={0.22}
            transparent
            opacity={0.9}
            clearcoat={1}
          />
        </mesh>

        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[1.82, 1.82]} />
          <meshStandardMaterial
            ref={leafMatRef}
            map={leafTex}
            emissiveMap={leafTex}
            emissive="#FF7A1A"
            emissiveIntensity={0.14}
            roughness={0.35}
            metalness={0.1}
            transparent
          />
        </mesh>

        {/* Subtle luminous laser scan line sweeping smoothly over specimen */}
        <mesh ref={scanBarRef} position={[0, 0, 0.028]}>
          <planeGeometry args={[1.78, 0.032]} />
          <meshBasicMaterial color="#FF9E5E" transparent opacity={0.45} depthWrite={false} />
        </mesh>

        <line geometry={rimGeo}>
          <lineBasicMaterial ref={rimMatRef} color="#FF7A1A" transparent opacity={0.8} />
        </line>

        <mesh position={[0, -1.16, 0.02]}>
          <planeGeometry args={[1.65, 0.25]} />
          <meshBasicMaterial map={badgeTex} transparent opacity={dimmed ? 0.45 : 0.94} depthWrite={false} />
        </mesh>

        {/* Subtle sparks leaving the specimen edge */}
        <instancedMesh ref={outSparksRef} args={[null, null, 8]}>
          <sphereGeometry args={[0.026, 6, 6]} />
          <meshBasicMaterial color="#FFB870" transparent opacity={0.85} />
        </instancedMesh>

        <pointLight ref={frameLightRef} position={[0, 0, 0.55]} color="#FF6A00" intensity={1.0} distance={3.5} decay={2} />
      </group>
    </group>
  );
};

/**
 * Stages 02, 03, 04: Floating Feature Planes with Independent Float/Rotation, Evolving GLSL Heatmap Shaders & Pooling Compression
 */
export const FeaturePlaneStackStage = ({
  stageId,
  title,
  subtitle,
  position,
  timelineKey,
  planeCount = 5,
  baseSize = 1.65,
  scaleStep = 0,
  variant = 'conv', // 'conv' | 'fmap' | 'pool'
  rotationY = 0.56,
  spreadX = 0.34,
  spreadZ = -0.24,
  timelineStateRef,
  simTimeRef,
  isHighlighted,
  dimmed = false,
  onHover,
  onSelect,
  reducedMotion,
  stageScale = 1,
  labelPos = [0, 1.48, 0],
}) => {
  const planeRefs = useRef([]);
  const matRefs = useRef([]);
  const shaderMatRefs = useRef([]);
  const rimRefs = useRef([]);
  const glowLightRef = useRef(null);
  const ambientOrbsRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const planes = useMemo(() => {
    const arr = [];
    for (let i = 0; i < planeCount; i++) {
      let textures;
      if (variant === 'conv') textures = createConvolutionPlaneTexture(i);
      else if (variant === 'fmap') textures = createFeatureMapTexture(i);
      else textures = createPoolingTexture(i);

      const s = baseSize * (1 - i * scaleStep);
      const borderPts = [
        new THREE.Vector3(-s / 2, -s / 2, 0.026),
        new THREE.Vector3(s / 2, -s / 2, 0.026),
        new THREE.Vector3(s / 2, s / 2, 0.026),
        new THREE.Vector3(-s / 2, s / 2, 0.026),
        new THREE.Vector3(-s / 2, -s / 2, 0.026),
      ];
      const borderGeo = new THREE.BufferGeometry().setFromPoints(borderPts);

      const cx = (i - (planeCount - 1) / 2) * spreadX;
      const cz = (i - (planeCount - 1) / 2) * spreadZ;

      const shaderMat =
        variant === 'conv' || variant === 'fmap'
          ? new THREE.ShaderMaterial({
              vertexShader: FEATURE_VERTEX,
              fragmentShader: FEATURE_FRAGMENT,
              uniforms: {
                uTime: { value: 0 },
                uEnergy: { value: 0.3 },
                uSeed: { value: i * 1.47 + (variant === 'fmap' ? 3.2 : 0.4) },
                uIsFmap: { value: variant === 'fmap' ? 1.0 : 0.28 },
                uDim: { value: 1.0 },
              },
              transparent: true,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })
          : null;

      arr.push({ i, textures, s, borderGeo, cx, cz, shaderMat });
    }
    return arr;
  }, [planeCount, variant, baseSize, scaleStep, spreadX, spreadZ]);

  useEffect(() => {
    return () => {
      planes.forEach((p) => {
        p.textures.map.dispose();
        p.textures.emissiveMap.dispose();
        p.borderGeo.dispose();
        p.shaderMat?.dispose();
      });
    };
  }, [planes]);

  const showFmapOrbs = variant === 'fmap';

  useFrame(() => {
    const t = simTimeRef.current;
    const dimMul = dimmed ? 0.38 : 1;
    const baseEnergy = Math.min(1, (timelineStateRef.current[timelineKey] || 0) + (isHighlighted ? 0.55 : 0)) * dimMul;

    planes.forEach((p, idx) => {
      const meshGroup = planeRefs.current[idx];
      const mat = matRefs.current[idx];
      const rim = rimRefs.current[idx];
      const shaderMat = shaderMatRefs.current[idx];

      // Progressive wave sweeping across planes 0 -> planeCount-1
      const subWave = THREE.MathUtils.clamp(baseEnergy * 1.5 - (idx / planeCount) * 0.48, 0, 1);

      if (meshGroup) {
        if (!reducedMotion) {
          meshGroup.position.y = Math.sin(t * 1.15 + idx * 0.72 + position[0]) * 0.048;
          meshGroup.rotation.y = rotationY + Math.sin(t * 0.78 + idx * 0.55) * 0.038;
          meshGroup.rotation.x = Math.sin(t * 0.65 + idx * 0.45) * 0.022;
          meshGroup.rotation.z = Math.cos(t * 0.62 + idx * 0.4) * 0.018;
        }
        // Subtle spatial compression illusion in Pooling stage as signal peaks
        if (variant === 'pool') {
          const compress = 1 - subWave * 0.14;
          meshGroup.position.x = p.cx * compress;
          meshGroup.position.z = p.cz * compress;
          meshGroup.scale.setScalar(1 - subWave * 0.05);
        }
      }

      if (mat) {
        const pulseMod = reducedMotion ? 1 : 0.88 + 0.12 * Math.sin(t * 2.2 + idx * 0.8);
        mat.emissiveIntensity =
          ((variant === 'fmap' ? 0.45 : 0.28) + subWave * (variant === 'fmap' ? 1.55 : 1.05) * pulseMod) * dimMul;
        mat.opacity = (0.68 + subWave * 0.26) * (dimmed ? 0.55 : 1);
      }

      if (shaderMat) {
        shaderMat.uniforms.uTime.value = t;
        shaderMat.uniforms.uEnergy.value = subWave;
        shaderMat.uniforms.uDim.value = dimMul;
      }

      if (rim) {
        rim.opacity = (0.28 + subWave * 0.7) * dimMul;
      }
    });

    if (ambientOrbsRef.current && showFmapOrbs && !reducedMotion) {
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2 + t * 0.45;
        const u = ((t * 0.4 + i * 0.13) % 1);
        dummy.position.set(
          Math.cos(angle) * 0.75 + (u - 0.5) * 0.5,
          Math.sin(t * 1.4 + i) * 0.55,
          Math.sin(angle) * 0.55
        );
        dummy.scale.setScalar((0.35 + baseEnergy * 0.85) * Math.sin(u * Math.PI) * dimMul);
        dummy.updateMatrix();
        ambientOrbsRef.current.setMatrixAt(i, dummy.matrix);
      }
      ambientOrbsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (glowLightRef.current) {
      glowLightRef.current.intensity = (0.35 + baseEnergy * 2.25) * dimMul;
    }
  });

  return (
    <group
      position={position}
      scale={stageScale}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover?.(stageId);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onHover?.(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(stageId);
      }}
    >
      <StageLabel title={title} subtitle={subtitle} position={labelPos} isHighlighted={isHighlighted} dimFactor={dimmed ? 0.45 : 1} />

      <group>
        {planes.map((p, idx) => (
          <group
            key={p.i}
            ref={(el) => {
              planeRefs.current[idx] = el;
            }}
            position={[p.cx, 0, p.cz]}
            rotation={[0, rotationY, 0]}
          >
            {/* Base Translucent Glass Plane */}
            <mesh>
              <planeGeometry args={[p.s, p.s]} />
              <meshPhysicalMaterial
                ref={(el) => {
                  matRefs.current[idx] = el;
                }}
                map={p.textures.map}
                emissiveMap={p.textures.emissiveMap}
                emissive={variant === 'fmap' ? '#FF6A00' : '#A855F7'}
                emissiveIntensity={0.35}
                transparent
                opacity={0.78}
                roughness={0.18}
                metalness={0.28}
                clearcoat={0.9}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>

            {/* Evolving GLSL Heatmap / Scan Sheen Shader Layer */}
            {p.shaderMat && (
              <mesh position={[0, 0, 0.008]}>
                <planeGeometry args={[p.s, p.s]} />
                <primitive
                  object={p.shaderMat}
                  ref={(el) => {
                    shaderMatRefs.current[idx] = el;
                  }}
                  attach="material"
                />
              </mesh>
            )}

            {/* Illuminated Metallic/Orange Glass Rim */}
            <line geometry={p.borderGeo}>
              <lineBasicMaterial
                ref={(el) => {
                  rimRefs.current[idx] = el;
                }}
                color={variant === 'fmap' || variant === 'pool' ? '#FF7A1A' : '#C084FC'}
                transparent
                opacity={0.48}
              />
            </line>
          </group>
        ))}

        {/* Fine glowing particles orbiting active Feature Map hotspots */}
        {showFmapOrbs && (
          <instancedMesh ref={ambientOrbsRef} args={[null, null, 12]}>
            <sphereGeometry args={[0.025, 6, 6]} />
            <meshBasicMaterial color="#FFB870" transparent opacity={0.85} />
          </instancedMesh>
        )}

        <pointLight
          ref={glowLightRef}
          position={[0.1, 0, 0.85]}
          color={variant === 'conv' ? '#9333EA' : '#FF5500'}
          intensity={0.75}
          distance={4}
          decay={2}
        />
      </group>
    </group>
  );
};

/**
 * Stage 05: Connected 3D Fully-Connected Neural Network + BROWN SPOT Result Panel
 */
export const NeuralClassifierStage = ({
  position,
  timelineStateRef,
  simTimeRef,
  isHighlighted,
  dimmed = false,
  onHover,
  onSelect,
  reducedMotion,
  stageScale = 1,
  particleCount = 26,
  labelPos = [0.25, 1.48, 0],
}) => {
  const col1Refs = useRef([]);
  const col2Refs = useRef([]);
  const synapseMatRef = useRef(null);
  const particleMeshRef = useRef(null);
  const resultMatRef = useRef(null);
  const resultRimRef = useRef(null);
  const resultLightRef = useRef(null);

  const resultTex = useMemo(() => createResultPanelTexture(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const scratchPt = useMemo(() => new THREE.Vector3(), []);

  const { col1Nodes, col2Nodes, edges, edgeGeo, resultRimGeo } = useMemo(() => {
    const c1 = [
      new THREE.Vector3(-0.92, 0.68, 0.14),
      new THREE.Vector3(-0.92, 0.22, -0.06),
      new THREE.Vector3(-0.92, -0.24, 0.08),
      new THREE.Vector3(-0.92, -0.70, -0.10),
    ];
    const c2 = [
      new THREE.Vector3(-0.22, 0.45, -0.08),
      new THREE.Vector3(-0.22, 0.0, 0.12),
      new THREE.Vector3(-0.22, -0.45, -0.04),
    ];

    const linkPairs = [];
    const positions = [];
    c1.forEach((a) => {
      c2.forEach((b) => {
        linkPairs.push([a, b]);
        positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      });
    });

    const cardEntry = new THREE.Vector3(0.32, 0, 0.02);
    c2.forEach((b) => {
      linkPairs.push([b, cardEntry]);
      positions.push(b.x, b.y, b.z, cardEntry.x, cardEntry.y, cardEntry.z);
    });

    const eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

    const rimShape = makeRoundedRectShape(1.56, 1.82, 0.16);
    const rimPts = rimShape.getPoints(32).map((p) => new THREE.Vector3(p.x, p.y, 0.032));
    rimPts.push(rimPts[0].clone());
    const rGeo = new THREE.BufferGeometry().setFromPoints(rimPts);

    return { col1Nodes: c1, col2Nodes: c2, edges: linkPairs, edgeGeo: eGeo, resultRimGeo: rGeo };
  }, []);

  useEffect(() => {
    return () => {
      resultTex.map.dispose();
      resultTex.emissiveMap.dispose();
      edgeGeo.dispose();
      resultRimGeo.dispose();
    };
  }, [resultTex, edgeGeo, resultRimGeo]);

  useFrame(() => {
    const t = simTimeRef.current;
    const dimMul = dimmed ? 0.4 : 1;
    const nodesEnergy = Math.min(1, (timelineStateRef.current.stage05nodes || 0) + (isHighlighted ? 0.55 : 0)) * dimMul;
    const linksEnergy = Math.min(1, (timelineStateRef.current.stage05links || 0) + (isHighlighted ? 0.55 : 0)) * dimMul;
    const outEnergy = Math.min(1, (timelineStateRef.current.stage05output || 0) + (isHighlighted ? 0.65 : 0)) * dimMul;

    col1Refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const nodeWave = THREE.MathUtils.clamp(nodesEnergy * 1.45 - i * 0.14, 0, 1);
      mesh.material.emissiveIntensity = (0.75 + nodeWave * 1.95) * dimMul;
      mesh.scale.setScalar(0.92 + nodeWave * 0.25);
    });

    col2Refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const nodeWave = THREE.MathUtils.clamp(linksEnergy * 1.45 - i * 0.18, 0, 1);
      mesh.material.emissiveIntensity = (0.8 + nodeWave * 2.15) * dimMul;
      mesh.scale.setScalar(0.95 + nodeWave * 0.28);
    });

    if (synapseMatRef.current) {
      synapseMatRef.current.opacity = (0.22 + linksEnergy * 0.7) * dimMul;
    }

    if (particleMeshRef.current && !reducedMotion) {
      for (let i = 0; i < particleCount; i++) {
        const [a, b] = edges[i % edges.length];
        const speed = 0.6 + (i % 3) * 0.18;
        const u = (t * speed + i / particleCount) % 1;
        scratchPt.lerpVectors(a, b, u);
        const s = (0.32 + linksEnergy * 0.92) * Math.sin(u * Math.PI) * dimMul;
        dummy.position.copy(scratchPt);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        particleMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      particleMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (resultMatRef.current) {
      resultMatRef.current.emissiveIntensity = (0.45 + outEnergy * 1.4) * dimMul;
      resultMatRef.current.opacity = dimmed ? 0.5 : 1;
    }
    if (resultRimRef.current) {
      resultRimRef.current.opacity = (0.55 + outEnergy * 0.45) * dimMul;
    }
    if (resultLightRef.current) {
      resultLightRef.current.intensity = (0.45 + outEnergy * 2.5) * dimMul;
    }
  });

  return (
    <group
      position={position}
      scale={stageScale}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover?.('stage05');
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onHover?.(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.('stage05');
      }}
    >
      <StageLabel title="Classification" subtitle="(Fully Connected)" position={labelPos} isHighlighted={isHighlighted} dimFactor={dimmed ? 0.45 : 1} />

      {col1Nodes.map((pos, idx) => (
        <mesh
          key={`c1-${idx}`}
          ref={(el) => {
            col1Refs.current[idx] = el;
          }}
          position={[pos.x, pos.y, pos.z]}
        >
          <sphereGeometry args={[0.092, 16, 16]} />
          <meshStandardMaterial color="#FF9E5E" emissive="#FF5500" emissiveIntensity={1.1} roughness={0.2} metalness={0.35} />
        </mesh>
      ))}

      {col2Nodes.map((pos, idx) => (
        <mesh
          key={`c2-${idx}`}
          ref={(el) => {
            col2Refs.current[idx] = el;
          }}
          position={[pos.x, pos.y, pos.z]}
        >
          <sphereGeometry args={[0.096, 16, 16]} />
          <meshStandardMaterial color="#FFB870" emissive="#FF6A00" emissiveIntensity={1.2} roughness={0.2} metalness={0.35} />
        </mesh>
      ))}

      <lineSegments geometry={edgeGeo}>
        <lineBasicMaterial ref={synapseMatRef} color="#FF7A1A" transparent opacity={0.45} />
      </lineSegments>

      <instancedMesh ref={particleMeshRef} args={[null, null, particleCount]}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshBasicMaterial color="#FFE0BD" transparent opacity={0.95} />
      </instancedMesh>

      {/* Classification Result Card: BROWN SPOT — Helminthosporium oryzae */}
      <group position={[1.08, 0, 0.05]} rotation={[0, -0.22, 0]}>
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[1.6, 1.86, 0.05]} />
          <meshPhysicalMaterial color="#140c09" metalness={0.6} roughness={0.22} clearcoat={1} />
        </mesh>

        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[1.48, 1.74]} />
          <meshStandardMaterial
            ref={resultMatRef}
            map={resultTex.map}
            emissiveMap={resultTex.emissiveMap}
            emissive="#FF5500"
            emissiveIntensity={0.65}
            roughness={0.3}
            metalness={0.2}
            transparent
          />
        </mesh>

        <line geometry={resultRimGeo}>
          <lineBasicMaterial ref={resultRimRef} color="#FF7A1A" transparent opacity={0.75} />
        </line>

        <pointLight ref={resultLightRef} position={[0, 0, 0.7]} color="#FF5500" intensity={0.85} distance={3.5} decay={2} />
      </group>
    </group>
  );
};

/**
 * Dark Metallic Chamfered Pedestal Plinth + Animated Orange Circuit Paths & Lab Floor Reflections
 */
export const ReflectiveLabFloor = ({ y = -1.36, stagePositions, timelineStateRef, simTimeRef }) => {
  const spotRefs = useRef([]);
  const rimMatRef = useRef(null);
  const pulseDotRef = useRef(null);

  const stageKeys = useMemo(() => ['stage01', 'stage02', 'stage03', 'stage04', 'stage05output'], []);

  const { plinthGeo, rimGeo, circuitGeo } = useMemo(() => {
    const pShape = createChamferedPlinthShape(11.6, 3.2, 0.45);
    const pGeo = new THREE.ExtrudeGeometry(pShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 2,
    });
    pGeo.rotateX(-Math.PI / 2);

    const pts = pShape.getPoints().map((p) => new THREE.Vector3(p.x, 0.18, -p.y));
    pts.push(pts[0].clone());
    const rGeo = new THREE.BufferGeometry().setFromPoints(pts);

    // Horizontal etched circuit bus lines running cleanly beneath stages along plinth top
    const cPts = [
      -5.1, 0.182, 0.95, 4.9, 0.182, 0.95,
      -5.1, 0.182, -0.95, 4.9, 0.182, -0.95,
      -3.8, 0.182, 0.95, -3.5, 0.182, 0.55,
      -0.9, 0.182, 0.95, -0.6, 0.182, 0.55,
      1.6, 0.182, 0.95, 1.9, 0.182, 0.55,
    ];
    const cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPts, 3));

    return { plinthGeo: pGeo, rimGeo: rGeo, circuitGeo: cGeo };
  }, []);

  useEffect(() => {
    return () => {
      plinthGeo.dispose();
      rimGeo.dispose();
      circuitGeo.dispose();
    };
  }, [plinthGeo, rimGeo, circuitGeo]);

  useFrame(() => {
    const t = simTimeRef.current;
    spotRefs.current.forEach((mat, i) => {
      if (!mat) return;
      const energy = timelineStateRef.current[stageKeys[i]] || 0;
      mat.opacity = 0.055 + energy * 0.16;
    });
    if (rimMatRef.current) {
      rimMatRef.current.opacity = 0.38 + 0.18 * Math.sin(t * 1.4);
    }
    if (pulseDotRef.current) {
      const px = -5.1 + ((t * 1.1) % 10.0);
      pulseDotRef.current.position.x = px;
    }
  });

  return (
    <group position={[0.05, y, 0]}>
      {/* Dark Lab Horizon Deck */}
      <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 14]} />
        <meshStandardMaterial color="#070505" metalness={0.78} roughness={0.28} />
      </mesh>
      <gridHelper args={[26, 36, '#3B180A', '#1B0D07']} position={[0, -0.01, 0]} />

      {/* Chamfered Obsidian Hardware Pedestal Plinth */}
      <mesh geometry={plinthGeo} position={[0, 0, 0]}>
        <meshPhysicalMaterial
          color="#130c09"
          metalness={0.72}
          roughness={0.26}
          clearcoat={0.65}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Glowing Orange Edge Trim around Pedestal Perimeter */}
      <line geometry={rimGeo}>
        <lineBasicMaterial ref={rimMatRef} color="#FF6A00" transparent opacity={0.48} />
      </line>

      {/* Subtle Etched Plinth Circuit Lines */}
      <lineSegments geometry={circuitGeo}>
        <lineBasicMaterial color="#FF5500" transparent opacity={0.28} />
      </lineSegments>

      {/* Traveling Circuit Pulse Light along Front Bevel */}
      <mesh ref={pulseDotRef} position={[-4.5, 0.185, 0.95]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshBasicMaterial color="#FF9E5E" />
      </mesh>

      {/* Reflective Glow Pools on Pedestal Top beneath each stage */}
      {stagePositions.map((sx, idx) => (
        <mesh key={idx} position={[sx, 0.184, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.0, 28]} />
          <meshBasicMaterial
            ref={(el) => {
              spotRefs.current[idx] = el;
            }}
            color={idx === 1 || idx === 2 ? '#A855F7' : '#FF5500'}
            transparent
            opacity={0.08}
          />
        </mesh>
      ))}
    </group>
  );
};
