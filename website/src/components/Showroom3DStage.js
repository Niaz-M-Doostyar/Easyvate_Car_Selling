'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Rotate3d, Sparkles } from 'lucide-react';

const PAINTS = [
  { name: 'Electric Cobalt', hex: 0x2563eb, css: '#2563eb' },
  { name: 'Pearl White', hex: 0xf1f5f9, css: '#e2e8f0' },
  { name: 'Obsidian', hex: 0x111827, css: '#111827' },
  { name: 'Crimson', hex: 0xdc2626, css: '#dc2626' },
  { name: 'Emerald', hex: 0x059669, css: '#059669' },
  { name: 'Champagne', hex: 0xd97706, css: '#d97706' },
];

export default function Showroom3DStage({ featuredSlide, onInspectFeatured }) {
  const mountRef = useRef(null);
  const paintMatRef = useRef(null);
  const [activePaint, setActivePaint] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(4.4, 2.05, 5.2);
    camera.lookAt(0, 0.55, 0);

    // Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.3);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(5, 8, 5);
    scene.add(keyLight);

    const rimBlue = new THREE.PointLight(0x38bdf8, 6, 18);
    rimBlue.position.set(-4.5, 2.6, -3.5);
    scene.add(rimBlue);

    const rimEmerald = new THREE.PointLight(0x10b981, 4.5, 16);
    rimEmerald.position.set(4.5, 1.8, -4.0);
    scene.add(rimEmerald);

    // Showroom Turntable Platform
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const discGeo = new THREE.CylinderGeometry(3.2, 3.45, 0.18, 64);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.72,
      roughness: 0.22,
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.y = -0.09;
    stageGroup.add(disc);

    // Glowing Halo Ring around Turntable
    const ringGeo = new THREE.TorusGeometry(3.25, 0.032, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.01;
    stageGroup.add(ring);

    // Outer Dashed Precision Ring
    const outerRingGeo = new THREE.RingGeometry(3.55, 3.6, 80);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.38,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.005;
    stageGroup.add(outerRing);

    // ======================================================================
    // Sculpted 3D Modern Sports Coupe / SUV Showroom Concept
    // ======================================================================
    const carGroup = new THREE.Group();
    stageGroup.add(carGroup);

    const bodyPaint = new THREE.MeshPhysicalMaterial({
      color: PAINTS[0].hex,
      metalness: 0.65,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    paintMatRef.current = bodyPaint;

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1120,
      metalness: 0.15,
      roughness: 0.05,
      transmission: 0.35,
      clearcoat: 1.0,
    });

    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x0b1120,
      metalness: 0.6,
      roughness: 0.35,
    });

    const alloyMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.15,
    });

    // Lower aerodynamic chassis (Extruded sleek profile)
    const shape = new THREE.Shape();
    shape.moveTo(-2.15, 0.36);
    shape.lineTo(-2.1, 0.68);
    shape.quadraticCurveTo(-1.8, 0.92, -1.12, 0.98);
    shape.lineTo(-0.55, 1.38);
    shape.quadraticCurveTo(0.12, 1.46, 0.88, 1.34);
    shape.lineTo(1.56, 0.95);
    shape.quadraticCurveTo(2.1, 0.88, 2.22, 0.56);
    shape.lineTo(2.18, 0.36);
    shape.closePath();

    const extrudeSettings = {
      depth: 1.66,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.12,
      bevelThickness: 0.14,
    };
    const bodyGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    bodyGeo.translate(0, 0, -0.83);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyPaint);
    carGroup.add(bodyMesh);

    // Panoramic Tinted Greenhouse Cabin
    const cabinShape = new THREE.Shape();
    cabinShape.moveTo(-1.02, 0.94);
    cabinShape.lineTo(-0.5, 1.36);
    cabinShape.quadraticCurveTo(0.12, 1.43, 0.82, 1.32);
    cabinShape.lineTo(1.42, 0.94);
    cabinShape.closePath();

    const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
      depth: 1.46,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.05,
      bevelThickness: 0.06,
    });
    cabinGeo.translate(0, 0, -0.73);
    const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
    carGroup.add(cabinMesh);

    // Underbody Carbon Diffuser Skirt
    const skirtGeo = new THREE.BoxGeometry(4.42, 0.14, 1.88);
    const skirt = new THREE.Mesh(skirtGeo, trimMat);
    skirt.position.set(0.02, 0.33, 0);
    carGroup.add(skirt);

    // Glowing LED Headlight Strip (Front +X)
    const headLightMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    const headStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 1.56), headLightMat);
    headStrip.position.set(2.26, 0.64, 0);
    carGroup.add(headStrip);

    // Glowing LED Taillight Blade (Rear -X)
    const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const tailStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.62), tailLightMat);
    tailStrip.position.set(-2.22, 0.72, 0);
    carGroup.add(tailStrip);

    // 4 Detailed 3D Wheels + Metallic Multi-Spoke Rims
    const wheels = [];
    const wheelPositions = [
      [1.36, 0.4, 0.93],
      [1.36, 0.4, -0.93],
      [-1.32, 0.4, 0.93],
      [-1.32, 0.4, -0.93],
    ];

    wheelPositions.forEach(([wx, wy, wz]) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(wx, wy, wz);

      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.28, 32), trimMat);
      tire.rotation.x = Math.PI / 2;
      wGroup.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.295, 24), alloyMat);
      rim.rotation.x = Math.PI / 2;
      wGroup.add(rim);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.31, 16), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      hub.rotation.x = Math.PI / 2;
      wGroup.add(hub);

      carGroup.add(wGroup);
      wheels.push(wGroup);
    });

    // Subtle Floating Showroom Light Dust Particles
    const pCount = 90;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const rad = 2.6 + Math.random() * 3.8;
      pPos[i * 3] = Math.cos(angle) * rad;
      pPos[i * 3 + 1] = 0.2 + Math.random() * 3.2;
      pPos[i * 3 + 2] = Math.sin(angle) * rad;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x60a5fa, size: 0.055, transparent: true, opacity: 0.65 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Interactive Drag & Pointer Orbit State
    let targetRotY = -0.55;
    let currentRotY = -0.55;
    let targetCamY = 2.05;
    let dragging = false;
    let prevX = 0;

    const onPointerDown = (e) => {
      dragging = true;
      setIsDragging(true);
      prevX = e.clientX;
    };
    const onPointerMove = (e) => {
      if (dragging) {
        const dx = e.clientX - prevX;
        prevX = e.clientX;
        targetRotY += dx * 0.011;
      } else {
        const rect = container.getBoundingClientRect();
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetCamY = 2.05 + ny * 0.65;
      }
    };
    const onPointerUp = () => {
      dragging = false;
      setIsDragging(false);
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!dragging) {
        targetRotY += 0.0045;
      }
      currentRotY += (targetRotY - currentRotY) * 0.08;
      stageGroup.rotation.y = currentRotY;
      camera.position.y += (targetCamY - camera.position.y) * 0.06;
      camera.lookAt(0, 0.55, 0);

      // Subtle hover float on car suspension + spinning wheels
      carGroup.position.y = Math.sin(t * 1.6) * 0.025;
      wheels.forEach((w) => {
        w.rotation.z -= 0.03;
      });
      particles.rotation.y = t * 0.08;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePaintSelect = (idx) => {
    setActivePaint(idx);
    if (paintMatRef.current) {
      paintMatRef.current.color.setHex(PAINTS[idx].hex);
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 26,
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 35%, #1e293b 0%, #0b1120 70%, #050811 100%)',
        border: '1px solid rgba(148, 163, 184, 0.22)',
        boxShadow: '0 28px 75px rgba(15, 23, 42, 0.2)',
        minHeight: 420,
        aspectRatio: '16 / 11',
      }}
    >
      {/* Interactive Three.js Canvas */}
      <div
        ref={mountRef}
        style={{
          position: 'absolute',
          inset: 0,
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'pan-y',
        }}
      />

      {/* Top HUD */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          insetInline: 14,
          zIndex: 5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 12px',
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.72)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            color: '#7dd3fc',
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: '0.08em',
          }}
        >
          <Rotate3d size={13} /> INTERACTIVE 3D STAGE • DRAG 360°
        </span>

        {featuredSlide && (
          <button
            type="button"
            onClick={onInspectFeatured}
            style={{
              pointerEvents: 'auto',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              borderRadius: 999,
              background: 'rgba(37, 99, 235, 0.9)',
              color: '#ffffff',
              fontSize: 11.5,
              fontWeight: 800,
              boxShadow: '0 6px 18px rgba(37, 99, 235, 0.35)',
            }}
          >
            <Sparkles size={12} />
            <span>{featuredSlide.title}</span>
          </button>
        )}
      </div>

      {/* Bottom 3D Paint Customizer Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 14,
          insetInline: 14,
          zIndex: 5,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          padding: '10px 14px',
          borderRadius: 16,
          background: 'rgba(15, 23, 42, 0.72)',
          backdropFilter: 'blur(14px)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          color: '#ffffff',
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 700, color: '#cbd5e1' }}>
          3D Finish: <strong style={{ color: '#ffffff' }}>{PAINTS[activePaint].name}</strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          {PAINTS.map((p, idx) => (
            <button
              key={p.name}
              type="button"
              onClick={() => handlePaintSelect(idx)}
              aria-label={`Select ${p.name} paint`}
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: p.css,
                border: activePaint === idx ? '2.5px solid #38bdf8' : '2px solid rgba(255,255,255,0.35)',
                transform: activePaint === idx ? 'scale(1.18)' : 'scale(1)',
                transition: 'transform 0.18s ease, border-color 0.18s ease',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
