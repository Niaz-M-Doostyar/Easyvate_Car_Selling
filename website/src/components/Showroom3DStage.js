'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectCoverflow, Navigation, Pagination } from 'swiper/modules';
import { ArrowRight, Gauge, Cog, Fuel, Sparkles, Layers } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { formatCurrency, getCurrencySymbol } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';

const THEMES = [
  { id: 'cobalt', name: 'Cobalt 3D', primary: 0x38bdf8, secondary: 0x2563eb, accent: 0x10b981, css: '#2563eb' },
  { id: 'emerald', name: 'Emerald 3D', primary: 0x34d399, secondary: 0x059669, accent: 0x38bdf8, css: '#059669' },
  { id: 'gold', name: 'Gold 3D', primary: 0xfbbf24, secondary: 0xd97706, accent: 0x38bdf8, css: '#d97706' },
  { id: 'crimson', name: 'Sport Red', primary: 0xfb7185, secondary: 0xe11d48, accent: 0x60a5fa, css: '#e11d48' },
];

const formatEngine = (engineType) => {
  if (!engineType) return null;
  const s = String(engineType).trim();
  return /^[0-9]+$/.test(s) ? `${s} cc` : s;
};

export default function Showroom3DStage({ vehicles = [], carouselSlides = [], onSelectVehicle, locale, detailLabel }) {
  const canvasMountRef = useRef(null);
  const lightsRef = useRef(null);
  const [themeIdx, setThemeIdx] = useState(0);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  // Build real-car slider list directly from live showroom vehicles (real images only, zero demo items!)
  const realCarSlides = useMemo(() => {
    const withPhotos = vehicles
      .filter((v) => {
        const imgs = v.images || v.allImages || (v.mainImage ? [v.mainImage] : []);
        return imgs.length > 0;
      })
      .slice(0, 12)
      .map((v) => {
        const imgs = v.images || v.allImages || [v.mainImage];
        const firstImg = typeof imgs[0] === 'string' ? imgs[0] : imgs[0]?.path;
        return {
          key: `veh-${v.id}`,
          image: publicAssetUrl(firstImg, '/img/cars/car-1.jpg'),
          title: `${v.manufacturer || ''} ${v.model || ''}`.trim(),
          year: v.year,
          priceText: v.sellingPrice
            ? formatCurrency(v.sellingPrice, v.sellingPriceCurrency || v.baseCurrency)
            : 'Contact',
          mileage: v.mileage ? `${Number(v.mileage).toLocaleString()} km` : null,
          transmission: v.transmission || null,
          engine: formatEngine(v.engineType),
          badge: v.category || v.status || 'Available',
          vehicle: v,
        };
      });

    if (withPhotos.length > 0) return withPhotos;

    // Fallback to DB carousel slides if /api/vehicles hasn't resolved yet
    return carouselSlides.map((s, idx) => ({
      key: `banner-${s.id || idx}`,
      image: publicAssetUrl(s.image, '/img/hero-bg.jpg'),
      title: `${s.title || ''} ${s.model || ''}`.trim(),
      year: null,
      priceText: s.price ? `${getCurrencySymbol(s.currency)}${parseInt(s.price, 10).toLocaleString()}` : '',
      mileage: null,
      transmission: null,
      engine: null,
      badge: 'Featured',
      vehicle: null,
    }));
  }, [vehicles, carouselSlides]);

  // Advanced Interactive Three.js 3D Geometric Sculpture & Architectural Showroom Backdrop
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const width = container.clientWidth || 680;
    const height = container.clientHeight || 470;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 9.2);

    // Dynamic Studio Lights
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(6, 8, 6);
    scene.add(keyLight);

    const lightA = new THREE.PointLight(THEMES[0].primary, 10, 26);
    lightA.position.set(-5.5, 3.2, 3.5);
    scene.add(lightA);

    const lightB = new THREE.PointLight(THEMES[0].accent, 8, 24);
    lightB.position.set(5.5, -1.8, 3.2);
    scene.add(lightB);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // 1. Central Advanced 3D Sculpted TorusKnot (Iridescent Metallic Architecture)
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      emissive: THEMES[0].secondary,
      emissiveIntensity: 0.28,
      metalness: 0.92,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      wireframe: false,
    });
    const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(2.05, 0.42, 160, 28, 2, 3), knotMat);
    knot.position.set(0, 0.25, -2.8);
    worldGroup.add(knot);

    // 2. Precision Wireframe Geodesic Icosahedron Cage enveloping the knot
    const cageMat = new THREE.MeshBasicMaterial({
      color: THEMES[0].primary,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const cage = new THREE.Mesh(new THREE.IcosahedronGeometry(3.45, 1), cageMat);
    cage.position.set(0, 0.25, -2.8);
    worldGroup.add(cage);

    // 3. Dual Gyroscopic 3D Showroom Rings
    const ringMat1 = new THREE.MeshStandardMaterial({
      color: THEMES[0].primary,
      emissive: THEMES[0].primary,
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.15,
    });
    const gyroRing1 = new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.032, 16, 120), ringMat1);
    gyroRing1.position.set(0, 0.25, -2.8);
    gyroRing1.rotation.x = Math.PI * 0.34;
    worldGroup.add(gyroRing1);

    const ringMat2 = new THREE.MeshStandardMaterial({
      color: THEMES[0].accent,
      emissive: THEMES[0].accent,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.2,
    });
    const gyroRing2 = new THREE.Mesh(new THREE.TorusGeometry(4.65, 0.025, 16, 120), ringMat2);
    gyroRing2.position.set(0, 0.25, -2.8);
    gyroRing2.rotation.y = Math.PI * 0.28;
    gyroRing2.rotation.x = -Math.PI * 0.24;
    worldGroup.add(gyroRing2);

    // 4. Floating Faceted 3D Metallic Crystal Shards (Octahedra & Dodecahedra)
    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      emissive: THEMES[0].primary,
      emissiveIntensity: 0.22,
      metalness: 0.88,
      roughness: 0.14,
      clearcoat: 1.0,
    });
    const shards = [];
    const shardCoords = [
      [-4.6, 2.3, -1.5, 0.44],
      [4.7, 2.1, -1.2, 0.5],
      [-5.1, -1.4, -0.8, 0.36],
      [4.9, -1.7, -1.6, 0.42],
      [-2.8, 2.8, -2.5, 0.3],
      [2.9, -2.4, -2.2, 0.34],
      [0.2, 3.1, -3.2, 0.32],
    ];
    shardCoords.forEach(([x, y, z, scale], i) => {
      const geo = i % 2 === 0 ? new THREE.OctahedronGeometry(scale, 0) : new THREE.DodecahedronGeometry(scale, 0);
      const mesh = new THREE.Mesh(geo, shardMat);
      mesh.position.set(x, y, z);
      worldGroup.add(mesh);
      shards.push({ mesh, baseY: y, phase: i * 0.9, speed: 0.7 + (i % 3) * 0.25 });
    });

    // 5. Perspective 3D Architectural Showroom Floor Grid
    const grid = new THREE.GridHelper(28, 34, THEMES[0].primary, 0x1e293b);
    grid.position.set(0, -2.65, -2);
    grid.material.transparent = true;
    grid.material.opacity = 0.42;
    scene.add(grid);

    // 6. Floating 3D Depth Particles
    const pCount = 110;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 16;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pPos[i * 3 + 2] = -6 + Math.random() * 6;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: THEMES[0].primary, size: 0.06, transparent: true, opacity: 0.65 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    lightsRef.current = { lightA, lightB, knotMat, cageMat, ringMat1, ringMat2, shardMat, pMat };

    // Smooth Mouse-Reactive 3D Camera Parallax
    let targetX = 0;
    let targetY = 1.4;
    const onPointerMove = (e) => {
      const r = container.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      targetX = nx * 2.2;
      targetY = 1.4 - ny * 1.1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 680;
      const h = container.clientHeight || 470;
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

      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (targetY - camera.position.y) * 0.05;
      camera.lookAt(0, 0.1, -2.2);

      knot.rotation.x = t * 0.24;
      knot.rotation.y = t * 0.36;
      cage.rotation.y = -t * 0.14;
      cage.rotation.z = t * 0.1;

      gyroRing1.rotation.z = t * 0.42;
      gyroRing1.rotation.y = Math.sin(t * 0.35) * 0.4;
      gyroRing2.rotation.z = -t * 0.32;
      gyroRing2.rotation.x = -Math.PI * 0.24 + Math.cos(t * 0.3) * 0.25;

      shards.forEach((s) => {
        s.mesh.rotation.x = t * s.speed * 0.6;
        s.mesh.rotation.y = t * s.speed * 0.8;
        s.mesh.position.y = s.baseY + Math.sin(t * 1.3 + s.phase) * 0.22;
      });

      particles.rotation.y = t * 0.04;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const switchTheme = (idx) => {
    setThemeIdx(idx);
    const th = THEMES[idx];
    const refs = lightsRef.current;
    if (!refs) return;
    refs.lightA.color.setHex(th.primary);
    refs.lightB.color.setHex(th.accent);
    refs.knotMat.emissive.setHex(th.secondary);
    refs.cageMat.color.setHex(th.primary);
    refs.ringMat1.color.setHex(th.primary);
    refs.ringMat1.emissive.setHex(th.primary);
    refs.ringMat2.color.setHex(th.accent);
    refs.ringMat2.emissive.setHex(th.accent);
    refs.shardMat.emissive.setHex(th.primary);
    refs.pMat.color.setHex(th.primary);
  };

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 28,
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 32%, #172554 0%, #0b1120 64%, #050811 100%)',
        border: '1px solid rgba(148, 163, 184, 0.22)',
        boxShadow: '0 28px 80px rgba(15, 23, 42, 0.24)',
        minHeight: 465,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px 0 18px',
      }}
    >
      {/* Advanced Three.js 3D Geometric WebGL Backdrop */}
      <div
        ref={canvasMountRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />

      {/* Top HUD Bar */}
      <div
        style={{
          position: 'relative',
          zIndex: 4,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          paddingInline: 18,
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
          <Layers size={13} /> 3D LIVE SHOWROOM • {realCarSlides.length} REAL CARS
        </span>

        {/* Real-time 3D Lighting & Geometry Accent Switcher */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '4px 10px',
            borderRadius: 999,
            background: 'rgba(15, 23, 42, 0.72)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
          }}
        >
          <span style={{ fontSize: 10.5, fontWeight: 700, color: '#cbd5e1', marginInlineEnd: 2 }}>3D Light:</span>
          {THEMES.map((th, idx) => (
            <button
              key={th.id}
              type="button"
              onClick={() => switchTheme(idx)}
              aria-label={`Switch 3D lighting to ${th.name}`}
              title={th.name}
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                background: th.css,
                border: themeIdx === idx ? '2px solid #ffffff' : '1.5px solid rgba(255,255,255,0.35)',
                transform: themeIdx === idx ? 'scale(1.2)' : 'scale(1)',
                transition: 'transform 0.18s ease',
              }}
            />
          ))}
        </div>
      </div>

      {/* Real Showroom Cars in True 3D Coverflow Perspective */}
      <div style={{ position: 'relative', zIndex: 4, width: '100%', paddingBlock: 10 }}>
        {realCarSlides.length > 0 ? (
          <Swiper
            key={`real-3d-slider-${realCarSlides.length}`}
            modules={[Autoplay, EffectCoverflow, Navigation, Pagination]}
            effect="coverflow"
            grabCursor
            centeredSlides
            slidesPerView={1.28}
            loop={realCarSlides.length > 2}
            autoplay={{ delay: 4200, disableOnInteraction: false, pauseOnMouseEnter: true }}
            coverflowEffect={{
              rotate: 28,
              stretch: -12,
              depth: 190,
              modifier: 1.15,
              slideShadows: true,
            }}
            navigation
            pagination={{ clickable: true }}
            onSlideChange={(s) => setActiveSlideIdx(s.realIndex)}
            breakpoints={{
              0: { slidesPerView: 1.12 },
              640: { slidesPerView: 1.32 },
            }}
            className="vm-swiper"
            style={{ paddingBottom: 34, paddingTop: 6 }}
          >
            {realCarSlides.map((slide, idx) => (
              <SwiperSlide key={slide.key}>
                <div
                  onClick={() => slide.vehicle && onSelectVehicle && onSelectVehicle(slide.vehicle)}
                  style={{
                    position: 'relative',
                    borderRadius: 22,
                    overflow: 'hidden',
                    background: 'rgba(15, 23, 42, 0.85)',
                    border: activeSlideIdx === idx ? '1.5px solid rgba(56, 189, 248, 0.65)' : '1px solid rgba(255,255,255,0.16)',
                    boxShadow: '0 22px 54px rgba(0, 0, 0, 0.45)',
                    cursor: slide.vehicle ? 'pointer' : 'default',
                  }}
                >
                  <div style={{ position: 'relative', aspectRatio: '16 / 10', overflow: 'hidden', background: '#0b1120' }}>
                    <img
                      src={slide.image}
                      alt={slide.title || 'Showroom Vehicle'}
                      fetchPriority={idx === 0 ? 'high' : 'auto'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(180deg, rgba(15,23,42,0.15) 0%, transparent 45%, rgba(15,23,42,0.92) 100%)',
                        pointerEvents: 'none',
                      }}
                    />
                    <div style={{ position: 'absolute', top: 12, insetInline: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="vm-badge vm-badge-blue">
                        <Sparkles size={11} /> {slide.badge}
                      </span>
                      {slide.year && <span className="vm-badge vm-badge-dark">{slide.year}</span>}
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '13px 16px 15px',
                      background: 'rgba(11, 17, 32, 0.92)',
                      backdropFilter: 'blur(14px)',
                      color: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                      <div style={{ fontSize: 16.5, fontWeight: 800, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <bdi>{slide.title}</bdi> {slide.year || ''}
                      </div>
                      <strong style={{ fontSize: 18, fontWeight: 800, color: '#38bdf8', flexShrink: 0 }} dir="ltr">
                        {slide.priceText}
                      </strong>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', gap: 10, fontSize: 11.5, color: '#94a3b8', fontWeight: 600 }}>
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

                      {slide.vehicle && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            fontSize: 11.5,
                            fontWeight: 800,
                            color: '#ffffff',
                            padding: '4px 10px',
                            borderRadius: 999,
                            background: THEMES[themeIdx].css,
                          }}
                        >
                          <span>{detailLabel || 'Inspect'}</span>
                          <ArrowRight size={12} className="vm-flip-rtl" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <div style={{ height: 320, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontWeight: 700 }}>
            Loading showroom vehicles...
          </div>
        )}
      </div>
    </div>
  );
}
