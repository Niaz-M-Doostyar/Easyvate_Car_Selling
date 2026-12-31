'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Section3DShapes() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const w = el.clientWidth || 600;
    const h = el.clientHeight || 200;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 50);
    camera.position.z = 7.5;

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const l1 = new THREE.PointLight(0x38bdf8, 12, 20);
    l1.position.set(-4, 3, 4);
    scene.add(l1);
    const l2 = new THREE.PointLight(0x34d399, 10, 20);
    l2.position.set(4, -2, 4);
    scene.add(l2);

    const matWire = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, wireframe: true, transparent: true, opacity: 0.25 });
    const matSolid = new THREE.MeshPhysicalMaterial({
      color: 0x1d4ed8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.35,
      metalness: 0.85,
      roughness: 0.15,
      clearcoat: 1,
    });

    const shapes = [
      { mesh: new THREE.Mesh(new THREE.TorusKnotGeometry(1.1, 0.28, 96, 16), matSolid), x: 3.4, y: 0.1, s: 0.45 },
      { mesh: new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), matWire), x: 3.4, y: 0.1, s: -0.25 },
      { mesh: new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), matWire), x: -3.8, y: -0.4, s: 0.5 },
      { mesh: new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.04, 12, 64), matSolid), x: -3.8, y: -0.4, s: -0.6 },
    ];
    shapes.forEach((item) => {
      item.mesh.position.set(item.x, item.y, -1);
      scene.add(item.mesh);
    });

    const onResize = () => {
      if (!el) return;
      const nw = el.clientWidth || 600;
      const nh = el.clientHeight || 200;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    let rafId;
    const clock = new THREE.Clock();
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      shapes.forEach((item) => {
        item.mesh.rotation.x = t * item.s;
        item.mesh.rotation.y = t * item.s * 1.3;
      });
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0, opacity: 0.85 }}
    />
  );
}
