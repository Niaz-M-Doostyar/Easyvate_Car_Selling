'use client';

import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gauge,
  Cog,
  Fuel,
  Sparkles,
  Play,
  Pause,
  Layers,
  Orbit,
} from 'lucide-react';
import { formatCurrency, getCurrencySymbol } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';
import { getSpaText } from '@/lib/spaStrings';

const THEMES = [
  { id: 'cobalt', name: 'Cobalt Cyber', primary: 0x38bdf8, secondary: 0x2563eb, accent: 0x10b981, css: '#2563eb', glow: 'rgba(56, 189, 248, 0.5)' },
  { id: 'emerald', name: 'Emerald Pulse', primary: 0x34d399, secondary: 0x059669, accent: 0x38bdf8, css: '#059669', glow: 'rgba(52, 211, 153, 0.5)' },
  { id: 'gold', name: 'Royal Gold', primary: 0xfbbf24, secondary: 0xd97706, accent: 0x38bdf8, css: '#d97706', glow: 'rgba(251, 191, 36, 0.5)' },
  { id: 'crimson', name: 'Track Red', primary: 0xfb7185, secondary: 0xe11d48, accent: 0x60a5fa, css: '#e11d48', glow: 'rgba(251, 113, 133, 0.5)' },
];

const formatEngine = (engineType) => {
  if (!engineType) return null;
  const s = String(engineType).trim();
  return /^[0-9]+$/.test(s) ? `${s} cc` : s;
};

export default function Showroom3DStage({
  vehicles = [],
  carouselSlides = [],
  onSelectVehicle,
  onBrowseInventory,
  locale = 'en',
  detailLabel,
}) {
  const ui = getSpaText(locale);
  const canvasMountRef = useRef(null);
  const sceneRefs = useRef(null);
  const warpPulseRef = useRef(0);

  const [themeIdx, setThemeIdx] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [viewStyle, setViewStyle] = useState('orbital'); // 'orbital' | 'deck'
  const [stageWidth, setStageWidth] = useState(1100);
  const [podTilt, setPodTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, over: false });
  const dragStartRef = useRef(null);

  useEffect(() => {
    const updateW = () => {
      if (canvasMountRef.current) setStageWidth(canvasMountRef.current.clientWidth || window.innerWidth);
    };
    updateW();
    window.addEventListener('resize', updateW);
    return () => window.removeEventListener('resize', updateW);
  }, []);

  const theme = THEMES[themeIdx];

  // Display ONLY the dedicated admin-managed slider images (carouselSlides)
  const slides = useMemo(() => {
    return (carouselSlides || []).map((s, idx) => {
      const titleText = `${String(s.title || '').trim()} ${String(s.model || '').trim()}`.trim();
      const rawPrice = parseFloat(s.price);
      const priceText = !Number.isNaN(rawPrice) && rawPrice > 0
        ? `${getCurrencySymbol(s.currency)}${Math.round(rawPrice).toLocaleString()}`
        : '';

      // Try to match a live inventory vehicle for instant modal inspection if clicked
      const titleLower = titleText.toLowerCase();
      const matchedVehicle =
        vehicles.find((v) => {
          const vName = `${v.manufacturer || ''} ${v.model || ''}`.trim().toLowerCase();
          return vName && (vName === titleLower || titleLower.includes(v.model?.toLowerCase() || '___'));
        }) || null;

      return {
        key: `slider-${s.id || idx}`,
        image: publicAssetUrl(s.image, '/img/hero-bg.jpg'),
        title: String(s.title || '').trim(),
        model: String(s.model || '').trim(),
        fullTitle: titleText,
        year: matchedVehicle?.year || null,
        priceText,
        mileage: matchedVehicle?.mileage ? `${Number(matchedVehicle.mileage).toLocaleString()} km` : null,
        transmission: matchedVehicle?.transmission || null,
        engine: formatEngine(matchedVehicle?.engineType),
        badge: ui.featuredSlider,
        vehicle: matchedVehicle,
      };
    });
  }, [carouselSlides, vehicles, ui.featuredSlider]);

  const total = slides.length;

  useEffect(() => {
    if (total > 0 && activeIdx >= total) {
      setActiveIdx(0);
    }
  }, [total, activeIdx]);

  const goTo = useCallback(
    (nextIndex) => {
      if (total <= 0) return;
      const wrapped = ((nextIndex % total) + total) % total;
      setActiveIdx(wrapped);
      // Trigger a reactive 3D warp burst in the Three.js scene!
      warpPulseRef.current = 1.0;
    },
    [total]
  );

  const goNext = useCallback(() => goTo(activeIdx + 1), [activeIdx, goTo]);
  const goPrev = useCallback(() => goTo(activeIdx - 1), [activeIdx, goTo]);

  // Auto-orbit timer
  useEffect(() => {
    if (!autoPlay || total <= 1) return;
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % total);
      warpPulseRef.current = 0.7;
    }, 4500);
    return () => clearInterval(id);
  }, [autoPlay, total]);

  // =========================================================================
  // Advanced Three.js 3D Sculptural Architecture:
  // - Concentric Glowing 3D Showroom Portal Arches receding into depth
  // - Organic Morphing 3D Liquid-Metal Polyhedron Core (live vertex wave!)
  // - Parametric 3D Helical Energy Ribbon (TubeGeometry)
  // - Dual Gyroscopic Precision Rings + Orbiting Faceted Crystal Satellites
  // - Reactive Speed-Warp Floor Grid + Starfield Particles
  // =========================================================================
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 540;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060b18, 0.045);

    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 1.3, 10.2);

    // Dynamic Studio Lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.8));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);

    const pointA = new THREE.PointLight(THEMES[0].primary, 14, 30);
    pointA.position.set(-6, 3.5, 4);
    scene.add(pointA);

    const pointB = new THREE.PointLight(THEMES[0].accent, 11, 28);
    pointB.position.set(6, -1.5, 4);
    scene.add(pointB);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Concentric Futuristic 3D Showroom Portal Arches receding into depth
    const archMat = new THREE.MeshStandardMaterial({
      color: THEMES[0].primary,
      emissive: THEMES[0].primary,
      emissiveIntensity: 0.72,
      metalness: 0.9,
      roughness: 0.15,
    });
    const arches = [];
    for (let i = 0; i < 6; i++) {
      const radius = 4.6 + i * 0.72;
      const archGeo = new THREE.TorusGeometry(radius, 0.03, 14, 96, Math.PI * 1.15);
      const arch = new THREE.Mesh(archGeo, archMat);
      arch.position.set(0, -0.8, -2.5 - i * 2.1);
      arch.rotation.z = -Math.PI * 0.075;
      rootGroup.add(arch);
      arches.push(arch);
    }

    // 2. Morphing Liquid-Metal 3D Icosahedron Core (real-time vertex displacement!)
    const coreGeo = new THREE.IcosahedronGeometry(2.0, 4);
    const basePositions = new Float32Array(coreGeo.attributes.position.array);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1224,
      emissive: THEMES[0].secondary,
      emissiveIntensity: 0.4,
      metalness: 0.95,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      flatShading: true,
    });
    const morphCore = new THREE.Mesh(coreGeo, coreMat);
    morphCore.position.set(0, 0.3, -4.4);
    rootGroup.add(morphCore);

    // Wireframe outer crystal shell around morphing core
    const wireMat = new THREE.MeshBasicMaterial({
      color: THEMES[0].primary,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const crystalShell = new THREE.Mesh(new THREE.IcosahedronGeometry(2.95, 1), wireMat);
    crystalShell.position.copy(morphCore.position);
    rootGroup.add(crystalShell);

    // 3. Parametric 3D Helical Energy Ribbon (TubeGeometry)
    const helixPoints = [];
    for (let i = 0; i <= 90; i++) {
      const u = (i / 90) * Math.PI * 4;
      const rad = 3.55 + Math.sin(u * 1.5) * 0.35;
      helixPoints.push(new THREE.Vector3(Math.cos(u) * rad, (i / 90 - 0.5) * 4.4, Math.sin(u) * rad));
    }
    const helixCurve = new THREE.CatmullRomCurve3(helixPoints);
    const helixMat = new THREE.MeshStandardMaterial({
      color: THEMES[0].accent,
      emissive: THEMES[0].accent,
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.2,
    });
    const helixMesh = new THREE.Mesh(new THREE.TubeGeometry(helixCurve, 120, 0.036, 10, false), helixMat);
    helixMesh.position.set(0, 0.2, -4.4);
    rootGroup.add(helixMesh);

    // 4. Orbiting 3D Faceted Crystal Satellites
    const satMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      emissive: THEMES[0].primary,
      emissiveIntensity: 0.3,
      metalness: 0.9,
      roughness: 0.1,
      clearcoat: 1,
    });
    const satellites = [];
    for (let i = 0; i < 8; i++) {
      const geo = i % 2 === 0 ? new THREE.OctahedronGeometry(0.32 + (i % 3) * 0.08, 0) : new THREE.DodecahedronGeometry(0.28 + (i % 2) * 0.08, 0);
      const mesh = new THREE.Mesh(geo, satMat);
      rootGroup.add(mesh);
      satellites.push({
        mesh,
        radius: 4.5 + (i % 3) * 1.1,
        angle: (i / 8) * Math.PI * 2,
        yOffset: (i % 2 === 0 ? 1 : -1) * (1.2 + (i % 3) * 0.7),
        speed: 0.28 + (i % 4) * 0.08,
      });
    }

    // 5. Reactive Speed-Warp Perspective Floor Grid + Light Particles
    const floorGrid = new THREE.GridHelper(38, 42, THEMES[0].primary, 0x1e293b);
    floorGrid.position.set(0, -2.85, -4);
    floorGrid.material.transparent = true;
    floorGrid.material.opacity = 0.45;
    scene.add(floorGrid);

    const pCount = 150;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 20;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pPos[i * 3 + 2] = -14 + Math.random() * 14;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: THEMES[0].primary, size: 0.065, transparent: true, opacity: 0.72 });
    const starField = new THREE.Points(pGeo, pMat);
    scene.add(starField);

    sceneRefs.current = { pointA, pointB, archMat, coreMat, wireMat, helixMat, satMat, pMat };

    // Mouse-driven 3D camera parallax
    let targetCamX = 0;
    let targetCamY = 1.3;
    const onPointerMove = (e) => {
      const r = container.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      targetCamX = nx * 2.5;
      targetCamY = 1.3 - ny * 1.1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 720;
      const nh = container.clientHeight || 540;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Decay slide-switch warp boost smoothly
      warpPulseRef.current *= 0.93;
      const boost = warpPulseRef.current;

      camera.position.x += (targetCamX - camera.position.x) * 0.05;
      camera.position.y += (targetCamY - camera.position.y) * 0.05;
      camera.lookAt(0, 0.05, -4);

      // Live organic vertex wave morph on the 3D polyhedron core!
      const posAttr = coreGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const bx = basePositions[i * 3];
        const by = basePositions[i * 3 + 1];
        const bz = basePositions[i * 3 + 2];
        const wave = 1 + Math.sin(bx * 2.4 + t * 2.2) * Math.cos(by * 2.4 + t * 1.8) * (0.14 + boost * 0.14);
        posAttr.setXYZ(i, bx * wave, by * wave, bz * wave);
      }
      posAttr.needsUpdate = true;

      morphCore.rotation.y = t * 0.35 + boost * 0.6;
      morphCore.rotation.x = t * 0.2;
      crystalShell.rotation.y = -t * 0.18;
      crystalShell.rotation.z = t * 0.12;
      helixMesh.rotation.y = t * (0.45 + boost * 1.4);

      // Animate concentric arches smoothly gliding toward the viewer
      arches.forEach((arch, idx) => {
        arch.position.z += 0.025 + boost * 0.16;
        if (arch.position.z > 1.2) arch.position.z = -11.4;
        arch.rotation.z = -Math.PI * 0.075 + Math.sin(t * 0.5 + idx) * 0.05;
      });

      // Orbit 3D satellites
      satellites.forEach((s) => {
        const a = s.angle + t * s.speed;
        s.mesh.position.set(
          Math.cos(a) * s.radius,
          s.yOffset + Math.sin(t * 1.4 + s.angle) * 0.35,
          -4.2 + Math.sin(a) * (s.radius * 0.55)
        );
        s.mesh.rotation.x = t * 0.9;
        s.mesh.rotation.y = t * 1.1;
      });

      // Advance floor grid & particles for kinetic depth motion
      floorGrid.position.z = -4 + ((t * (1.2 + boost * 5)) % 0.9);
      const pts = pGeo.attributes.position;
      for (let i = 0; i < pCount; i++) {
        let pz = pts.getZ(i) + 0.04 + boost * 0.24;
        if (pz > 2) pz = -12;
        pts.setZ(i, pz);
      }
      pts.needsUpdate = true;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, []);

  const handleThemeSwitch = (idx) => {
    setThemeIdx(idx);
    warpPulseRef.current = 0.85;
    const th = THEMES[idx];
    const refs = sceneRefs.current;
    if (!refs) return;
    refs.pointA.color.setHex(th.primary);
    refs.pointB.color.setHex(th.accent);
    refs.archMat.color.setHex(th.primary);
    refs.archMat.emissive.setHex(th.primary);
    refs.coreMat.emissive.setHex(th.secondary);
    refs.wireMat.color.setHex(th.primary);
    refs.helixMat.color.setHex(th.accent);
    refs.helixMat.emissive.setHex(th.accent);
    refs.satMat.emissive.setHex(th.primary);
    refs.pMat.color.setHex(th.primary);
  };

  // Compute circular relative offset (-2, -1, 0, +1, +2) for true 3D orbital positioning
  const getRelativeOffset = (index) => {
    if (total === 0) return 0;
    let diff = index - activeIdx;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  // Compute responsive 3D spatial transform for each full-width panoramic car pod
  const getPodTransform = (offset) => {
    const abs = Math.abs(offset);
    const spread = stageWidth >= 1024 ? 360 : stageWidth >= 680 ? 250 : 155;
    if (viewStyle === 'deck') {
      return {
        x: offset * (spread * 0.45),
        y: abs * 16,
        z: -abs * 160,
        rotateY: offset * -14,
        rotateZ: offset * 3.2,
        scale: Math.max(0.72, 1 - abs * 0.12),
        opacity: abs > 2 ? 0 : Math.max(0.32, 1 - abs * 0.32),
        zIndex: 20 - abs * 4,
      };
    }
    return {
      x: offset * spread,
      y: abs * 12,
      z: -abs * 240,
      rotateY: offset * -34,
      rotateZ: 0,
      scale: Math.max(0.7, 1 - abs * 0.15),
      opacity: abs > 2 ? 0 : Math.max(0.28, 1 - abs * 0.32),
      zIndex: 20 - abs * 4,
    };
  };

  const handleDragStart = (e) => {
    dragStartRef.current = e.clientX ?? e.touches?.[0]?.clientX ?? null;
  };

  const handleDragEnd = (e) => {
    if (dragStartRef.current == null) return;
    const endX = e.clientX ?? e.changedTouches?.[0]?.clientX ?? dragStartRef.current;
    const delta = endX - dragStartRef.current;
    dragStartRef.current = null;
    if (Math.abs(delta) > 42) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const handleActivePodMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    setPodTilt({
      rx: (0.5 - ny) * 10,
      ry: (nx - 0.5) * 12,
      gx: nx * 100,
      gy: ny * 100,
      over: true,
    });
  };

  const activeSlide = slides[activeIdx] || null;

  return (
    <div
      onMouseDown={handleDragStart}
      onMouseUp={handleDragEnd}
      onTouchStart={handleDragStart}
      onTouchEnd={handleDragEnd}
      style={{
        position: 'relative',
        borderRadius: 30,
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 28%, #101f44 0%, #070d1e 65%, #040711 100%)',
        border: '1px solid rgba(148, 163, 184, 0.24)',
        boxShadow: '0 32px 90px rgba(15, 23, 42, 0.28)',
        minHeight: 495,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '14px 20px 38px',
        userSelect: 'none',
      }}
    >
      {/* Live Advanced Three.js 3D Sculptural Architecture */}
      <div
        ref={canvasMountRef}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none' }}
      />

      {/* Top Interactive 3D HUD Bar */}
      <div
        style={{
          position: 'relative',
          zIndex: 30,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              borderRadius: 999,
              background: 'rgba(15, 23, 42, 0.78)',
              backdropFilter: 'blur(12px)',
              border: `1px solid ${theme.glow}`,
              color: '#e0f2fe',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.08em',
            }}
          >
            <Orbit size={13} style={{ color: theme.css }} /> {ui.orbitalTitle} • <span dir="ltr">{activeIdx + 1}/{total || 1}</span>
          </span>

          {/* 3D Slider Geometry Mode Switcher: Orbital Ring vs Stacked 3D Deck */}
          <div
            style={{
              display: 'inline-flex',
              padding: 3,
              borderRadius: 999,
              background: 'rgba(15, 23, 42, 0.76)',
              border: '1px solid rgba(255,255,255,0.14)',
            }}
          >
            {[
              { id: 'orbital', label: ui.orbital, icon: Orbit },
              { id: 'deck', label: ui.deck3d, icon: Layers },
            ].map((m) => {
              const MIcon = m.icon;
              const on = viewStyle === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setViewStyle(m.id);
                    warpPulseRef.current = 0.6;
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '4px 10px',
                    borderRadius: 999,
                    fontSize: 10.5,
                    fontWeight: 800,
                    background: on ? theme.css : 'transparent',
                    color: on ? '#ffffff' : '#94a3b8',
                    transition: 'all 0.2s',
                  }}
                >
                  <MIcon size={11} />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Lighting Swatches + Auto-Orbit Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px',
              borderRadius: 999,
              background: 'rgba(15, 23, 42, 0.78)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.14)',
            }}
          >
            {THEMES.map((th, idx) => (
              <button
                key={th.id}
                type="button"
                onClick={() => handleThemeSwitch(idx)}
                aria-label={`Switch 3D lighting to ${th.name}`}
                title={th.name}
                style={{
                  width: 15,
                  height: 15,
                  borderRadius: '50%',
                  background: th.css,
                  border: themeIdx === idx ? '2px solid #ffffff' : '1.5px solid rgba(255,255,255,0.35)',
                  transform: themeIdx === idx ? 'scale(1.22)' : 'scale(1)',
                  transition: 'transform 0.18s ease',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAutoPlay((p) => !p)}
            aria-label={autoPlay ? 'Pause 3D rotation' : 'Play 3D rotation'}
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: 'rgba(15, 23, 42, 0.78)',
              border: '1px solid rgba(255,255,255,0.16)',
              color: '#e2e8f0',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {autoPlay ? <Pause size={12} /> : <Play size={12} />}
          </button>
        </div>
      </div>

      {/* ====================================================================
          TRUE 3D SPATIAL ORBITAL STAGE (Custom Sculpted Chamfered Car Pods)
         ==================================================================== */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          height: 368,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1550,
          cursor: 'grab',
        }}
      >
        {/* Holographic Glowing Pedestal Disc directly under active 3D car pod */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: 8,
            width: 560,
            height: 76,
            borderRadius: '50%',
            background: `radial-gradient(ellipse at center, ${theme.glow} 0%, transparent 70%)`,
            filter: 'blur(14px)',
            transform: 'rotateX(65deg)',
            pointerEvents: 'none',
          }}
        />

        {/* Prev / Next Floating 3D Navigation Orbs */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous car"
              style={{
                position: 'absolute',
                insetInlineStart: 4,
                zIndex: 40,
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'rgba(15, 23, 42, 0.82)',
                backdropFilter: 'blur(12px)',
                border: `1px solid ${theme.glow}`,
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
              }}
            >
              <ChevronLeft size={18} className="vm-flip-rtl" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next car"
              style={{
                position: 'absolute',
                insetInlineEnd: 4,
                zIndex: 40,
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: 'rgba(15, 23, 42, 0.82)',
                backdropFilter: 'blur(12px)',
                border: `1px solid ${theme.glow}`,
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
              }}
            >
              <ChevronRight size={18} className="vm-flip-rtl" />
            </button>
          </>
        )}

        {/* 3D Orbital Car Pods */}
        <AnimatePresence initial={false}>
          {slides.map((slide, idx) => {
            const offset = getRelativeOffset(idx);
            if (Math.abs(offset) > 2) return null;
            const tf = getPodTransform(offset);
            const isCenter = offset === 0;

            // Futuristic aerodynamic chamfered polygon shape!
            const podClip = 'polygon(22px 0%, 100% 0%, 100% calc(100% - 22px), calc(100% - 22px) 100%, 0% 100%, 0% 22px)';

            return (
              <motion.div
                key={slide.key}
                initial={false}
                animate={{
                  x: tf.x,
                  y: tf.y,
                  z: tf.z,
                  rotateY: tf.rotateY + (isCenter && podTilt.over ? podTilt.ry : 0),
                  rotateX: isCenter && podTilt.over ? podTilt.rx : 0,
                  rotateZ: tf.rotateZ,
                  scale: tf.scale,
                  opacity: tf.opacity,
                }}
                transition={{
                  type: 'spring',
                  stiffness: isCenter && podTilt.over ? 420 : 210,
                  damping: isCenter && podTilt.over ? 26 : 25,
                  mass: 0.9,
                }}
                onMouseMove={isCenter ? handleActivePodMove : undefined}
                onMouseLeave={isCenter ? () => setPodTilt({ rx: 0, ry: 0, gx: 50, gy: 50, over: false }) : undefined}
                onClick={() => {
                  if (!isCenter) {
                    goTo(idx);
                  } else if (slide.vehicle && onSelectVehicle) {
                    onSelectVehicle(slide.vehicle);
                  } else if (onBrowseInventory) {
                    onBrowseInventory();
                  }
                }}
                style={{
                  position: 'absolute',
                  width: 'min(540px, 84%)',
                  zIndex: tf.zIndex,
                  cursor: 'pointer',
                  filter: isCenter ? 'none' : 'brightness(0.74) saturate(0.88)',
                }}
              >
                {/* Glowing Chamfered Outer Rim Shell */}
                <div
                  style={{
                    padding: 2,
                    clipPath: podClip,
                    background: isCenter
                      ? `linear-gradient(135deg, ${theme.css}, #38bdf8, #34d399, ${theme.css})`
                      : 'rgba(148, 163, 184, 0.28)',
                    boxShadow: isCenter ? `0 26px 64px rgba(0,0,0,0.55), 0 0 36px ${theme.glow}` : '0 16px 36px rgba(0,0,0,0.45)',
                  }}
                >
                  <div
                    style={{
                      position: 'relative',
                      clipPath: podClip,
                      background: '#0b1222',
                      overflow: 'hidden',
                    }}
                  >
                    {/* Live Prismatic Specular Glare Overlay on Active Pod */}
                    {isCenter && (
                      <div
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          inset: 0,
                          zIndex: 6,
                          pointerEvents: 'none',
                          background: `radial-gradient(circle at ${podTilt.gx}% ${podTilt.gy}%, rgba(255,255,255,0.24), transparent 52%)`,
                          opacity: podTilt.over ? 1 : 0,
                          transition: 'opacity 0.2s',
                        }}
                      />
                    )}

                    {/* Real Vehicle Photo */}
                    <div style={{ position: 'relative', aspectRatio: '16 / 10', overflow: 'hidden', background: '#070b14' }}>
                      <img
                        src={slide.image}
                        alt={slide.title || 'Showroom Car'}
                        draggable={false}
                        fetchPriority={isCenter ? 'high' : 'auto'}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'linear-gradient(180deg, rgba(7,11,20,0.22) 0%, transparent 40%, rgba(7,11,20,0.94) 100%)',
                          pointerEvents: 'none',
                        }}
                      />

                      {/* Floating Holographic Top Badges */}
                      <div style={{ position: 'absolute', top: 12, insetInline: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 4 }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            padding: '4px 10px',
                            borderRadius: 999,
                            background: theme.css,
                            color: '#ffffff',
                            fontSize: 10.5,
                            fontWeight: 800,
                            letterSpacing: '0.06em',
                          }}
                        >
                          <Sparkles size={11} /> {slide.badge}
                        </span>
                        {slide.year && (
                          <span
                            style={{
                              padding: '4px 10px',
                              borderRadius: 999,
                              background: 'rgba(15, 23, 42, 0.8)',
                              border: '1px solid rgba(255,255,255,0.2)',
                              color: '#ffffff',
                              fontSize: 11,
                              fontWeight: 800,
                            }}
                          >
                            {slide.year}
                          </span>
                        )}
                      </div>

                      {/* Futuristic HUD Corner Reticle Marks */}
                      <div
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          bottom: 10,
                          insetInline: 14,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-end',
                          zIndex: 4,
                          color: '#ffffff',
                        }}
                      >
                        <div style={{ maxWidth: '64%' }}>
                          <div style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.2, textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>
                            <bdi>{slide.title}</bdi>{' '}
                            {slide.model && <bdi style={{ color: '#cbd5e1' }}>{slide.model}</bdi>}
                          </div>
                        </div>
                        <strong style={{ fontSize: 19, fontWeight: 900, color: '#38bdf8', textShadow: '0 2px 12px rgba(0,0,0,0.85)' }} dir="ltr">
                          {slide.priceText}
                        </strong>
                      </div>
                    </div>

                    {/* Sleek Chamfered Cockpit Spec Bar */}
                    <div
                      style={{
                        padding: '11px 14px 13px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        background: 'linear-gradient(90deg, rgba(15,23,42,0.96), rgba(15,23,42,0.86))',
                        color: '#cbd5e1',
                      }}
                    >
                      <div style={{ display: 'flex', gap: 10, fontSize: 11, fontWeight: 700, flexWrap: 'wrap' }}>
                        {slide.mileage && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Gauge size={12} style={{ color: '#38bdf8' }} /> {slide.mileage}
                          </span>
                        )}
                        {slide.transmission && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Cog size={12} style={{ color: '#38bdf8' }} /> {slide.transmission}
                          </span>
                        )}
                        {slide.engine && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Fuel size={12} style={{ color: '#38bdf8' }} /> {slide.engine}
                          </span>
                        )}
                      </div>

                      {isCenter && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (slide.vehicle && onSelectVehicle) onSelectVehicle(slide.vehicle);
                            else if (onBrowseInventory) onBrowseInventory();
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '5px 11px',
                            borderRadius: 999,
                            background: theme.css,
                            color: '#ffffff',
                            fontSize: 11,
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          <span>{detailLabel || 'View Details'}</span>
                          <ArrowRight size={12} className="vm-flip-rtl" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Bottom Interactive 3D Real-Car Thumbnail Filmstrip */}
      {slides.length > 1 && (
        <div
          style={{
            position: 'relative',
            zIndex: 30,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            overflowX: 'auto',
            paddingBlock: 4,
            scrollbarWidth: 'none',
          }}
        >
          {slides.map((s, idx) => {
            const on = idx === activeIdx;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`View ${s.title}`}
                style={{
                  position: 'relative',
                  width: on ? 56 : 42,
                  height: 32,
                  borderRadius: 9,
                  overflow: 'hidden',
                  flexShrink: 0,
                  border: on ? `2px solid ${theme.css}` : '1px solid rgba(255,255,255,0.2)',
                  opacity: on ? 1 : 0.55,
                  transform: on ? 'translateY(-2px)' : 'none',
                  boxShadow: on ? `0 0 14px ${theme.glow}` : 'none',
                  transition: 'all 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <img src={s.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
