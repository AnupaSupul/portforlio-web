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

/**
 * Helper: Rounded rectangle Shape centered at (0,0) in XY.
 */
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

/**
 * Floating Stage Header Labels rendered via synchronous high-DPI CanvasTexture.
 */
const StageLabel = ({ title, subtitle, position = [0, 1.48, 0], isHighlighted, scale = 1 }) => {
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
        opacity={0.96}
        depthWrite={false}
      />
    </mesh>
  );
};

/**
 * Wavy 3D Sinusoidal Energy Ribbons + Traveling Instanced Photons between stages.
 */
export const EnergyRibbonFlow = ({
  startPos,
  endPos,
  ribbonKey,
  timelineStateRef,
  activeHighlight = false,
  particleCount = 15,
  vertical = false,
  reducedMotion = false,
}) => {
  const particleMeshRef = useRef(null);
  const lineMatRefs = useRef([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const scratchPt = useMemo(() => new THREE.Vector3(), []);

  // Build 5 undulating sine strands between startPos & endPos
  const { strands, strandGeometries } = useMemo(() => {
    const strandData = [];
    const geos = [];
    const numStrands = 5;

    for (let s = 0; s < numStrands; s++) {
      const spreadIdx = s - (numStrands - 1) / 2;
      const pts = [];
      const segments = 24;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const p = new THREE.Vector3().lerpVectors(
          new THREE.Vector3(...startPos),
          new THREE.Vector3(...endPos),
          t
        );
        const env = Math.sin(t * Math.PI);
        const wave = Math.sin(t * Math.PI * 3 + spreadIdx * 0.45) * 0.08 * env;
        if (vertical) {
          p.x += spreadIdx * 0.075 + wave;
          p.z += Math.cos(t * Math.PI * 2 + spreadIdx) * 0.04 * env;
        } else {
          p.y += spreadIdx * 0.065 + wave;
          p.z += Math.sin(t * Math.PI * 2 + spreadIdx) * 0.05 * env;
        }
        pts.push(p);
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
      strandData.push(curve);
      geos.push(lineGeo);
    }

    return { strands: strandData, strandGeometries: geos };
  }, [startPos, endPos, vertical]);

  useEffect(() => {
    return () => {
      strandGeometries.forEach((g) => g.dispose());
    };
  }, [strandGeometries]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const level = timelineStateRef.current[ribbonKey] || 0;
    const boost = activeHighlight ? 0.55 : 0;
    const energy = Math.min(1, level + boost);

    lineMatRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const centerWeight = 1 - Math.abs(idx - 2) * 0.16;
      mat.opacity = (0.14 + energy * 0.78) * centerWeight;
    });

    if (particleMeshRef.current && !reducedMotion) {
      for (let i = 0; i < particleCount; i++) {
        const strand = strands[i % strands.length];
        const u = ((t * 0.68 + i / particleCount) % 1);
        strand.getPointAt(u, scratchPt);
        const env = Math.sin(u * Math.PI);
        const s = (0.35 + energy * 0.85) * (0.3 + 0.7 * env);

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
            color={idx === 2 ? '#FFB26B' : '#FF5500'}
            transparent
            opacity={0.35}
          />
        </line>
      ))}
      <instancedMesh ref={particleMeshRef} args={[null, null, particleCount]}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshBasicMaterial color="#FFD09E" transparent opacity={0.95} />
      </instancedMesh>
    </group>
  );
};

/**
 * Stage 01: Input Rice Leaf Floating Display Frame
 */
export const InputLeafStage = ({
  position,
  rotationY = 0.36,
  scale = 1,
  timelineStateRef,
  isHighlighted,
  onHover,
  onSelect,
  reducedMotion,
  labelPos = [0, 1.44, 0],
}) => {
  const groupRef = useRef(null);
  const rimMatRef = useRef(null);
  const frameLightRef = useRef(null);
  const leafMatRef = useRef(null);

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

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const energy = Math.min(1, (timelineStateRef.current.stage01 || 0) + (isHighlighted ? 0.6 : 0));

    if (groupRef.current && !reducedMotion) {
      groupRef.current.position.y = Math.sin(t * 1.1) * 0.035;
    }
    if (rimMatRef.current) {
      rimMatRef.current.opacity = 0.55 + energy * 0.45;
    }
    if (leafMatRef.current) {
      leafMatRef.current.emissiveIntensity = 0.08 + energy * 0.32;
    }
    if (frameLightRef.current) {
      frameLightRef.current.intensity = 0.6 + energy * 2.2;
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
      <StageLabel title="Input Rice Leaf" position={labelPos} isHighlighted={isHighlighted} />

      <group ref={groupRef} rotation={[0, rotationY, 0]}>
        {/* Glass Backing Frame */}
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

        {/* Botanical Brown Spot Specimen Image */}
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
          />
        </mesh>

        {/* Illuminated Orange Border */}
        <line geometry={rimGeo}>
          <lineBasicMaterial ref={rimMatRef} color="#FF7A1A" transparent opacity={0.8} />
        </line>

        {/* Small Stage Specimen Sub-Tag */}
        <mesh position={[0, -1.18, 0.02]}>
          <planeGeometry args={[1.65, 0.25]} />
          <meshBasicMaterial map={badgeTex} transparent opacity={0.92} depthWrite={false} />
        </mesh>

        <pointLight ref={frameLightRef} position={[0, 0, 0.55]} color="#FF6A00" intensity={1.0} distance={3.5} decay={2} />
      </group>
    </group>
  );
};

/**
 * Stages 02, 03, 04: Floating Translucent Feature Map & Pooling Plane Stacks
 */
export const FeaturePlaneStackStage = ({
  stageId,
  title,
  subtitle,
  position,
  timelineKey,
  planeCount = 5,
  baseSize = 1.65,
  scaleStep = 0, // > 0 for Stage 04 visible dimensional reduction
  variant = 'conv', // 'conv' | 'fmap' | 'pool'
  rotationY = 0.54,
  spreadX = 0.34,
  spreadZ = -0.26,
  timelineStateRef,
  isHighlighted,
  onHover,
  onSelect,
  reducedMotion,
  stageScale = 1,
  labelPos = [0, 1.48, 0],
}) => {
  const planeRefs = useRef([]);
  const matRefs = useRef([]);
  const rimRefs = useRef([]);
  const glowLightRef = useRef(null);

  const planes = useMemo(() => {
    const arr = [];
    for (let i = 0; i < planeCount; i++) {
      let textures;
      if (variant === 'conv') textures = createConvolutionPlaneTexture(i);
      else if (variant === 'fmap') textures = createFeatureMapTexture(i);
      else textures = createPoolingTexture(i);

      const s = baseSize * (1 - i * scaleStep);
      const borderPts = [
        new THREE.Vector3(-s / 2, -s / 2, 0.025),
        new THREE.Vector3(s / 2, -s / 2, 0.025),
        new THREE.Vector3(s / 2, s / 2, 0.025),
        new THREE.Vector3(-s / 2, s / 2, 0.025),
        new THREE.Vector3(-s / 2, -s / 2, 0.025),
      ];
      const borderGeo = new THREE.BufferGeometry().setFromPoints(borderPts);

      const cx = (i - (planeCount - 1) / 2) * spreadX;
      const cz = (i - (planeCount - 1) / 2) * spreadZ;

      arr.push({ i, textures, s, borderGeo, cx, cz });
    }
    return arr;
  }, [planeCount, variant, baseSize, scaleStep, spreadX, spreadZ]);

  useEffect(() => {
    return () => {
      planes.forEach((p) => {
        p.textures.map.dispose();
        p.textures.emissiveMap.dispose();
        p.borderGeo.dispose();
      });
    };
  }, [planes]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const baseEnergy = Math.min(1, (timelineStateRef.current[timelineKey] || 0) + (isHighlighted ? 0.55 : 0));

    planes.forEach((p, idx) => {
      const meshGroup = planeRefs.current[idx];
      const mat = matRefs.current[idx];
      const rim = rimRefs.current[idx];

      // Progressive wave sweeping across stacked planes 0 -> planeCount-1
      const subWave = THREE.MathUtils.clamp(baseEnergy * 1.45 - (idx / planeCount) * 0.45, 0, 1);

      if (meshGroup && !reducedMotion) {
        meshGroup.position.y = Math.sin(t * 1.15 + idx * 0.65 + position[0]) * 0.038;
        meshGroup.rotation.y = rotationY + Math.sin(t * 0.75 + idx * 0.5) * 0.03;
        meshGroup.rotation.z = Math.cos(t * 0.65 + idx * 0.4) * 0.015;
      }
      if (mat) {
        const pulseMod = reducedMotion ? 1 : 0.88 + 0.12 * Math.sin(t * 2.2 + idx * 0.8);
        mat.emissiveIntensity = (variant === 'fmap' ? 0.42 : 0.25) + subWave * (variant === 'fmap' ? 1.55 : 1.05) * pulseMod;
        mat.opacity = 0.72 + subWave * 0.24;
      }
      if (rim) {
        rim.opacity = 0.28 + subWave * 0.68;
      }
    });

    if (glowLightRef.current) {
      glowLightRef.current.intensity = 0.35 + baseEnergy * 2.2;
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
      <StageLabel title={title} subtitle={subtitle} position={labelPos} isHighlighted={isHighlighted} />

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
            {/* Translucent Feature Plate */}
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
                roughness={0.2}
                metalness={0.25}
                clearcoat={0.85}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>

            {/* Neon Orange Edge Lighting Rim */}
            <line geometry={p.borderGeo}>
              <lineBasicMaterial
                ref={(el) => {
                  rimRefs.current[idx] = el;
                }}
                color={variant === 'fmap' || variant === 'pool' ? '#FF7A1A' : '#C084FC'}
                transparent
                opacity={0.45}
              />
            </line>
          </group>
        ))}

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
 * Stage 05: Connected 3D Fully-Connected Neural Network + BROWN SPOT Result Display
 */
export const NeuralClassifierStage = ({
  position,
  timelineStateRef,
  isHighlighted,
  onHover,
  onSelect,
  reducedMotion,
  stageScale = 1,
  particleCount = 24,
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

    // Final output connection bridge from col2 middle to Result Card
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

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const nodesEnergy = Math.min(1, (timelineStateRef.current.stage05nodes || 0) + (isHighlighted ? 0.55 : 0));
    const linksEnergy = Math.min(1, (timelineStateRef.current.stage05links || 0) + (isHighlighted ? 0.55 : 0));
    const outEnergy = Math.min(1, (timelineStateRef.current.stage05output || 0) + (isHighlighted ? 0.65 : 0));

    col1Refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const nodeWave = THREE.MathUtils.clamp(nodesEnergy * 1.4 - i * 0.14, 0, 1);
      mesh.material.emissiveIntensity = 0.75 + nodeWave * 1.9;
      mesh.scale.setScalar(0.92 + nodeWave * 0.25);
    });

    col2Refs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const nodeWave = THREE.MathUtils.clamp(linksEnergy * 1.4 - i * 0.18, 0, 1);
      mesh.material.emissiveIntensity = 0.8 + nodeWave * 2.1;
      mesh.scale.setScalar(0.95 + nodeWave * 0.28);
    });

    if (synapseMatRef.current) {
      synapseMatRef.current.opacity = 0.22 + linksEnergy * 0.68;
    }

    if (particleMeshRef.current && !reducedMotion) {
      for (let i = 0; i < particleCount; i++) {
        const [a, b] = edges[i % edges.length];
        const u = (t * 0.75 + i / particleCount) % 1;
        scratchPt.lerpVectors(a, b, u);
        const s = (0.3 + linksEnergy * 0.9) * Math.sin(u * Math.PI);
        dummy.position.copy(scratchPt);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        particleMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      particleMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (resultMatRef.current) {
      resultMatRef.current.emissiveIntensity = 0.45 + outEnergy * 1.35;
    }
    if (resultRimRef.current) {
      resultRimRef.current.opacity = 0.55 + outEnergy * 0.45;
    }
    if (resultLightRef.current) {
      resultLightRef.current.intensity = 0.45 + outEnergy * 2.4;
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
      <StageLabel title="Classification" subtitle="(Fully Connected)" position={labelPos} isHighlighted={isHighlighted} />

      {/* Neural Network Nodes & Synapses */}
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
 * Dark Scientific Reflective Floor Grid with soft glowing under-stage pools matching reference screenshots.
 */
export const ReflectiveLabFloor = ({ y = -1.68, stagePositions, timelineStateRef }) => {
  const spotRefs = useRef([]);

  const stageKeys = useMemo(() => ['stage01', 'stage02', 'stage03', 'stage04', 'stage05output'], []);

  useFrame(() => {
    spotRefs.current.forEach((mat, i) => {
      if (!mat) return;
      const energy = timelineStateRef.current[stageKeys[i]] || 0;
      mat.opacity = 0.045 + energy * 0.14;
    });
  });

  return (
    <group position={[0, y, 0]}>
      {/* Dark Reflective Obsidian Lab Table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 12]} />
        <meshStandardMaterial color="#090707" metalness={0.75} roughness={0.26} />
      </mesh>

      {/* Fine Perspective Warm Laboratory Grid Lines */}
      <gridHelper args={[24, 34, '#3B180A', '#221008']} position={[0, 0.005, 0]} />

      {/* Warm Floor Light Pools beneath active CNN stages */}
      {stagePositions.map((sx, idx) => (
        <mesh key={idx} position={[sx, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.1, 32]} />
          <meshBasicMaterial
            ref={(el) => {
              spotRefs.current[idx] = el;
            }}
            color={idx === 1 || idx === 2 ? '#A855F7' : '#FF5500'}
            transparent
            opacity={0.07}
          />
        </mesh>
      ))}
    </group>
  );
};
