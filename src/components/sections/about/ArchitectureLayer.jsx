import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Creates a chamfered octagonal glass platter Shape centered at (0, 0).
 */
const createChamferedSlabShape = (width, depth, chamfer = 0.28) => {
  const hw = width / 2;
  const hd = depth / 2;
  const c = Math.min(chamfer, hw * 0.35, hd * 0.38);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + c, -hd);
  shape.lineTo(hw - c, -hd);
  shape.lineTo(hw, -hd + c);
  shape.lineTo(hw, hd - c);
  shape.lineTo(hw - c, hd);
  shape.lineTo(-hw + c, hd);
  shape.lineTo(-hw, hd - c);
  shape.lineTo(-hw, -hd + c);
  shape.closePath();
  return shape;
};

/**
 * Draws crisp vector-style layer icons onto the platter surface texture canvas.
 */
const drawLayerIcon = (ctx, iconType, x, y, emissiveOnly = false) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = emissiveOnly ? '#FF6A00' : '#FF8A33';
  ctx.fillStyle = emissiveOnly ? '#FF5500' : 'rgba(255, 85, 0, 0.16)';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = '#FF5500';
  ctx.shadowBlur = emissiveOnly ? 30 : 20;

  if (iconType === 'window') {
    ctx.beginPath();
    ctx.roundRect(-92, -68, 184, 136, 18);
    if (!emissiveOnly) ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-92, -30);
    ctx.lineTo(92, -30);
    ctx.stroke();

    [-62, -40, -18].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(dx, -49, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FF7A1A';
      ctx.fill();
    });

    ctx.fillStyle = emissiveOnly ? '#FF8A33' : '#FFFFFF';
    ctx.font = '800 56px "Plus Jakarta Sans", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('</>', 0, 22);
  } else if (iconType === 'layers') {
    [-34, 0, 34].forEach((dy, i) => {
      ctx.beginPath();
      ctx.moveTo(0, dy - 32);
      ctx.lineTo(86, dy);
      ctx.lineTo(0, dy + 32);
      ctx.lineTo(-86, dy);
      ctx.closePath();
      if (!emissiveOnly && i === 0) {
        ctx.fillStyle = 'rgba(255, 106, 0, 0.28)';
        ctx.fill();
      }
      ctx.stroke();
    });
  } else if (iconType === 'database') {
    const rx = 50;
    const ry = 17;
    ctx.beginPath();
    ctx.ellipse(0, -42, rx, ry, 0, 0, Math.PI * 2);
    if (!emissiveOnly) ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-rx, -42);
    ctx.lineTo(-rx, 42);
    ctx.ellipse(0, 42, rx, ry, 0, Math.PI, 0, true);
    ctx.lineTo(rx, -42);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
    ctx.stroke();
  } else if (iconType === 'cloud') {
    ctx.beginPath();
    ctx.moveTo(-42, 32);
    ctx.bezierCurveTo(-76, 32, -84, -18, -48, -24);
    ctx.bezierCurveTo(-40, -64, 28, -68, 44, -30);
    ctx.bezierCurveTo(82, -26, 86, 32, 46, 32);
    ctx.closePath();
    if (!emissiveOnly) ctx.fill();
    ctx.stroke();
  } else if (iconType === 'vision') {
    ctx.beginPath();
    ctx.roundRect(-72, -58, 144, 116, 20);
    if (!emissiveOnly) ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#FF6A00';
    ctx.fill();
  } else if (iconType === 'cpu') {
    ctx.beginPath();
    ctx.roundRect(-48, -48, 96, 96, 16);
    if (!emissiveOnly) ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-24, -24, 48, 48, 8);
    ctx.stroke();
    [-26, 0, 26].forEach((offset) => {
      ctx.beginPath();
      ctx.moveTo(offset, -48);
      ctx.lineTo(offset, -68);
      ctx.moveTo(offset, 48);
      ctx.lineTo(offset, 68);
      ctx.moveTo(-48, offset);
      ctx.lineTo(-68, offset);
      ctx.moveTo(48, offset);
      ctx.lineTo(68, offset);
      ctx.stroke();
    });
  }
  ctx.restore();
};

/**
 * Generates paired high-DPI (1600x760) color + emissive CanvasTextures calibrated
 * for deep-tilted (~60deg horizontal) 3D glass platters so text remains crisp and readable.
 */
const createSlabTextures = (config) => {
  const w = 1600;
  const h = 760;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const ctx = colorCanvas.getContext('2d');

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = w;
  emissiveCanvas.height = h;
  const eCtx = emissiveCanvas.getContext('2d');

  // Clip diffuse canvas to chamfered platter silhouette
  const pad = 12;
  const c = 115;
  const clipChamfer = (targetCtx) => {
    targetCtx.beginPath();
    targetCtx.moveTo(pad + c, pad);
    targetCtx.lineTo(w - pad - c, pad);
    targetCtx.lineTo(w - pad, pad + c);
    targetCtx.lineTo(w - pad, h - pad - c);
    targetCtx.lineTo(w - pad - c, h - pad);
    targetCtx.lineTo(pad + c, h - pad);
    targetCtx.lineTo(pad, h - pad - c);
    targetCtx.lineTo(pad, pad + c);
    targetCtx.closePath();
  };
  clipChamfer(ctx);
  ctx.clip();

  // Translucent dark smoked bronze glass gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, 'rgba(34, 15, 9, 0.84)');
  bg.addColorStop(0.5, 'rgba(58, 24, 12, 0.78)');
  bg.addColorStop(1, 'rgba(24, 11, 7, 0.86)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle metallic specular sheen across the upper & lower edges
  const frontSheen = ctx.createLinearGradient(0, h - 130, 0, h);
  frontSheen.addColorStop(0, 'rgba(255, 85, 0, 0)');
  frontSheen.addColorStop(1, 'rgba(255, 138, 51, 0.22)');
  ctx.fillStyle = frontSheen;
  ctx.fillRect(0, h - 130, w, 130);

  // Crisp glowing chamfer border line
  ctx.strokeStyle = 'rgba(255, 148, 77, 0.55)';
  ctx.lineWidth = 5;
  clipChamfer(ctx);
  ctx.stroke();

  // Emissive map base
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);
  eCtx.strokeStyle = 'rgba(255, 95, 15, 0.65)';
  eCtx.lineWidth = 6;
  clipChamfer(eCtx);
  eCtx.stroke();

  if (config.layout === 'split') {
    const { leftBlock, rightBlock } = config;

    // Vertical glowing hairline divider
    ctx.strokeStyle = 'rgba(255, 132, 48, 0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(w / 2, 130);
    ctx.lineTo(w / 2, h - 130);
    ctx.stroke();

    eCtx.strokeStyle = 'rgba(255, 85, 0, 0.45)';
    eCtx.lineWidth = 4;
    eCtx.beginPath();
    eCtx.moveTo(w / 2, 130);
    eCtx.lineTo(w / 2, h - 130);
    eCtx.stroke();

    const drawHalf = (block, startX) => {
      drawLayerIcon(ctx, block.icon, startX + 106, h / 2 + 30, false);
      drawLayerIcon(eCtx, block.icon, startX + 106, h / 2 + 30, true);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 50px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(block.title, startX + 206, h / 2 - 16, 500);

      ctx.fillStyle = '#FED7AA';
      ctx.font = '500 32px "Plus Jakarta Sans", monospace';
      ctx.fillText(block.techs.join('  •  '), startX + 206, h / 2 + 74, 500);

      eCtx.fillStyle = '#58240A';
      eCtx.font = '800 50px "Plus Jakarta Sans", system-ui, sans-serif';
      eCtx.textAlign = 'left';
      eCtx.textBaseline = 'middle';
      eCtx.fillText(block.title, startX + 206, h / 2 - 16, 500);
    };

    drawHalf(leftBlock, 52);
    drawHalf(rightBlock, w / 2 + 28);
  } else {
    const badgeW = 192;
    const badgeH = 148;
    const badgeX = 96;
    const badgeY = (h - badgeH) / 2;

    const drawBadge = (targetCtx, isEmissive) => {
      targetCtx.save();
      targetCtx.shadowColor = '#FF5500';
      targetCtx.shadowBlur = isEmissive ? 34 : 26;

      if (config.badgeVariant === 'light') {
        targetCtx.fillStyle = isEmissive ? '#FF8A33' : '#FFF7ED';
      } else {
        targetCtx.fillStyle = '#FF5500';
      }
      targetCtx.beginPath();
      targetCtx.roundRect(badgeX, badgeY, badgeW, badgeH, 34);
      targetCtx.fill();

      targetCtx.fillStyle =
        config.badgeVariant === 'light'
          ? isEmissive
            ? '#3B1304'
            : '#FF5500'
          : '#FFFFFF';
      targetCtx.font = '900 56px "Plus Jakarta Sans", monospace';
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';
      targetCtx.fillText(config.badge, badgeX + badgeW / 2, h / 2 + 3);
      targetCtx.restore();
    };

    drawBadge(ctx, false);
    drawBadge(eCtx, true);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 56px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(config.title, 336, h / 2 - 52, 920);

    ctx.fillStyle = '#FED7AA';
    ctx.font = '500 34px "Plus Jakarta Sans", monospace';
    ctx.fillText(config.techs.join('  •  '), 336, h / 2 + 46, 920);

    eCtx.fillStyle = '#522209';
    eCtx.font = '800 56px "Plus Jakarta Sans", system-ui, sans-serif';
    eCtx.textAlign = 'left';
    eCtx.textBaseline = 'middle';
    eCtx.fillText(config.title, 336, h / 2 - 52, 920);

    drawLayerIcon(ctx, config.icon, w - 200, h / 2, false);
    drawLayerIcon(eCtx, config.icon, w - 200, h / 2, true);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = 8;

  return { map, emissiveMap };
};

/**
 * Floating Horizontal 3D Beveled Glass Architectural Platter
 */
const ArchitectureLayer = ({
  config,
  baseY,
  width,
  depth,
  tiltX = -1.04,
  pulseCenter,
  floatPhase,
  cycleTimeRef,
  isHovered,
  isSelected,
  onHover,
  onSelect,
  reducedMotion,
}) => {
  const groupRef = useRef(null);
  const rimTopMatRef = useRef(null);
  const rimBottomMatRef = useRef(null);
  const faceMatRef = useRef(null);
  const glassMatRef = useRef(null);
  const localLightRef = useRef(null);

  const textures = useMemo(() => createSlabTextures(config), [config]);

  const { slabGeo, rimTopGeo, rimBottomGeo, faceGeo } = useMemo(() => {
    const chamfer = 0.28;
    const shape = createChamferedSlabShape(width, depth, chamfer);
    const thickness = 0.13;
    const bevel = 0.042;

    const sGeo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
    });
    sGeo.translate(0, 0, -thickness / 2);

    const pts = shape.getPoints();
    // Upper chamfer neon rim
    const topPts = pts.map((p) => new THREE.Vector3(p.x, p.y, thickness / 2 + bevel + 0.004));
    topPts.push(topPts[0].clone());
    const rtGeo = new THREE.BufferGeometry().setFromPoints(topPts);

    // Lower front glass thickness neon rim creating crisp frosted 3D glass edge depth
    const botPts = pts.map((p) => new THREE.Vector3(p.x, p.y, -thickness / 2 - bevel));
    botPts.push(botPts[0].clone());
    const rbGeo = new THREE.BufferGeometry().setFromPoints(botPts);

    const fGeo = new THREE.PlaneGeometry(width - 0.04, depth - 0.04);

    return { slabGeo: sGeo, rimTopGeo: rtGeo, rimBottomGeo: rbGeo, faceGeo: fGeo };
  }, [width, depth]);

  useEffect(() => {
    return () => {
      textures.map.dispose();
      textures.emissiveMap.dispose();
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      slabGeo.dispose();
      rimTopGeo.dispose();
      rimBottomGeo.dispose();
      faceGeo.dispose();
    };
  }, [slabGeo, rimTopGeo, rimBottomGeo, faceGeo]);

  const circularPulse = (u, center, halfWidth) => {
    let diff = Math.abs(u - center);
    if (diff > 0.5) diff = 1 - diff;
    if (diff >= halfWidth) return 0;
    return 0.5 * (1 + Math.cos((diff / halfWidth) * Math.PI));
  };

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const u = cycleTimeRef.current;

    const wave = circularPulse(u, pulseCenter, 0.16);
    const activeBoost = isHovered ? 0.95 : isSelected ? 0.55 : 0;

    if (groupRef.current) {
      if (reducedMotion) {
        groupRef.current.position.y = baseY;
        groupRef.current.rotation.set(tiltX, 0, 0);
      } else {
        const floatY = Math.sin(t * 1.15 + floatPhase) * 0.045;
        const hoverLift = isHovered ? 0.06 : 0;
        groupRef.current.position.y = baseY + floatY + hoverLift;

        // Horizontal 3D platter orientation with subtle independent pitch/roll motion
        groupRef.current.rotation.x = tiltX + Math.sin(t * 0.8 + floatPhase) * 0.025;
        groupRef.current.rotation.z = Math.cos(t * 0.7 + floatPhase) * 0.02;
        groupRef.current.rotation.y = Math.sin(t * 0.55 + floatPhase) * 0.03;
      }
    }

    if (faceMatRef.current) {
      faceMatRef.current.emissiveIntensity = 0.7 + wave * 1.3 + activeBoost;
    }
    if (glassMatRef.current) {
      glassMatRef.current.emissiveIntensity = 0.18 + wave * 0.55 + activeBoost * 0.45;
    }
    if (rimTopMatRef.current) {
      rimTopMatRef.current.opacity = Math.min(1, 0.72 + wave * 0.28 + activeBoost * 0.3);
    }
    if (rimBottomMatRef.current) {
      rimBottomMatRef.current.opacity = Math.min(1, 0.55 + wave * 0.45 + activeBoost * 0.35);
    }
    if (localLightRef.current) {
      localLightRef.current.intensity = 0.35 + wave * 2.4 + activeBoost * 1.4;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[0, baseY, 0.08]}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover?.(config.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onHover?.(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(config.id);
      }}
    >
      {/* Thick Chamfered Smoked Glass & Metallic Body showing clear 3D side bevels */}
      <mesh geometry={slabGeo}>
        <meshPhysicalMaterial
          ref={glassMatRef}
          color="#2B130B"
          emissive="#FF5500"
          emissiveIntensity={0.22}
          metalness={0.52}
          roughness={0.18}
          clearcoat={1}
          clearcoatRoughness={0.12}
          transparent
          opacity={0.76}
        />
      </mesh>

      {/* High-DPI Crisp Platter Faceplate */}
      <mesh geometry={faceGeo} position={[0, 0, 0.111]}>
        <meshStandardMaterial
          ref={faceMatRef}
          map={textures.map}
          emissiveMap={textures.emissiveMap}
          emissive="#FF6A00"
          emissiveIntensity={0.85}
          transparent
          opacity={0.96}
          roughness={0.28}
          metalness={0.2}
        />
      </mesh>

      {/* Glowing Upper & Lower Neon Bevel Perimeter Rims */}
      <line geometry={rimTopGeo}>
        <lineBasicMaterial ref={rimTopMatRef} color="#FF9E5E" transparent opacity={0.85} />
      </line>
      <line geometry={rimBottomGeo}>
        <lineBasicMaterial ref={rimBottomMatRef} color="#FF5500" transparent opacity={0.65} />
      </line>

      {/* Local glowing under-platter light cast downward onto layer below */}
      <pointLight
        ref={localLightRef}
        position={[0, -0.05, 0.45]}
        color="#FF6A00"
        intensity={0.45}
        distance={3.8}
        decay={2}
      />
    </group>
  );
};

export default ArchitectureLayer;
