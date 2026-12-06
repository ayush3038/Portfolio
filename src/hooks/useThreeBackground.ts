import { useEffect } from 'react';
import type { RefObject } from 'react';
import * as THREE from 'three';
import {
  getProfileSettings,
  stepDownProfile,
} from '../lib/performanceProfile';
import type {
  DeviceCapabilities,
  PerformanceProfile,
  ProfileSettings,
} from '../lib/performanceProfile';

export interface ThreeMotionState {
  sec: number;
  vel: number;
  mx: number;
  my: number;
  profile: PerformanceProfile;
  settings: ProfileSettings;
  capabilities: DeviceCapabilities;
}

type LayoutFn = (
  index: number,
  total: number,
  isMobile: boolean,
) => [number, number, number, number];

const LAYOUTS: LayoutFn[] = [
  (i, n, mob) => {
    const a = (i / n) * 6.283 + 0.4;
    return [
      0.52 + 0.5 * Math.cos(a) * (mob ? 0.7 : 1),
      0.82 * Math.sin(a),
      Math.cos(a * 2),
      1,
    ];
  },
  (i, n) => [i % 2 ? 0.93 : -0.93, (i / n) * 2 - 1, 0, 0.8],
  (i, n) => [(i / n) * 2.1 - 1.05, i % 2 ? 0.84 : -0.84, 0, 0.9],
  (i, n) => [0.94, (i / n) * 1.9 - 0.95, -1, 0.7],
  (i, n) => [-0.94, (i / n) * 1.9 - 0.95, -1, 0.7],
  (i, n) => [(i / n) * 2 - 1, -0.88, 0, 0.8],
  (i, n) => {
    const a = (i / n) * 6.283;
    return [0.55 * Math.cos(a), 0.62 * Math.sin(a), 0, 1.1];
  },
];

interface ShapeUserData {
  b: number;
  on: number;
  s: number;
}

function buildGeometries(detail: 'high' | 'medium' | 'low'): THREE.BufferGeometry[] {
  if (detail === 'low') {
    return [
      new THREE.SphereGeometry(1, 18, 14),
      new THREE.TorusGeometry(1, 0.4, 14, 28),
      new THREE.TorusKnotGeometry(0.75, 0.28, 48, 8),
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.OctahedronGeometry(1.1),
      new THREE.ConeGeometry(0.9, 1.8, 18),
      new THREE.CylinderGeometry(0.6, 0.6, 1.8, 18),
    ];
  }
  if (detail === 'medium') {
    return [
      new THREE.SphereGeometry(1, 28, 20),
      new THREE.TorusGeometry(1, 0.4, 20, 40),
      new THREE.TorusKnotGeometry(0.75, 0.28, 72, 12),
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.OctahedronGeometry(1.1),
      new THREE.ConeGeometry(0.9, 1.8, 24),
      new THREE.CylinderGeometry(0.6, 0.6, 1.8, 24),
    ];
  }
  return [
    new THREE.SphereGeometry(1, 48, 32),
    new THREE.TorusGeometry(1, 0.4, 32, 64),
    new THREE.TorusKnotGeometry(0.75, 0.28, 140, 16),
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.OctahedronGeometry(1.1),
    new THREE.ConeGeometry(0.9, 1.8, 32),
    new THREE.CylinderGeometry(0.6, 0.6, 1.8, 32),
  ];
}

export function useThreeBackground(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  motionRef: RefObject<ThreeMotionState>,
  renderTickRef: RefObject<((ts: number) => void) | null>,
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const enableCssFallback = () => {
      canvas.style.display = 'none';
      document.body.classList.add('gl-fallback');
    };

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMotionQuery.matches;
    const initialSettings = motionRef.current.settings;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: initialSettings.profile === 'high' && !motionRef.current.capabilities.isNarrowViewport,
        alpha: true,
        powerPreference:
          initialSettings.profile === 'low' ? 'low-power' : 'default',
      });
      canvas.style.display = '';
      document.body.classList.remove('gl-fallback');
    } catch {
      enableCssFallback();
      renderTickRef.current = null;
      return;
    }

    THREE.ColorManagement.enabled = false;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, initialSettings.maxDpr),
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
    camera.position.z = 12;

    let envRT: THREE.WebGLRenderTarget | null = null;
    const lights: THREE.Light[] = [];

    if (initialSettings.usePmremEnv) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0xb9b2a4);

      const envPlanes: Array<{
        geo: THREE.PlaneGeometry;
        mat: THREE.MeshBasicMaterial;
      }> = [];
      const lightPanels: Array<[number, number, number, number, number, number]> = [
        [0, 5, 0, 10, 1, 0],
        [5, 0, 2, 0.8, 8, 1],
        [-5, 0, 2, 0.8, 8, 1],
        [0, -5, 2, 10, 0.8, 0],
        [0, 0, 6, 5, 3, 0],
      ];
      lightPanels.forEach(([x, y, z, w, h], i) => {
        const geo = new THREE.PlaneGeometry(w, h);
        const mat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(i === 4 ? 0xfff3e0 : 0xffffff).multiplyScalar(
            i === 4 ? 1.4 : 3.5,
          ),
          side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        mesh.lookAt(0, 0, 0);
        envScene.add(mesh);
        envPlanes.push({ geo, mat });
      });

      envRT = pmrem.fromScene(envScene, 0.02);
      scene.environment = envRT.texture;
      envPlanes.forEach(({ geo, mat }) => {
        geo.dispose();
        mat.dispose();
      });
      pmrem.dispose();
    } else {
      // Lightweight studio rig for balanced/low-power devices (no PMREM startup stall)
      const hemi = new THREE.HemisphereLight(0xffffff, 0xb9b2a4, 2.1);
      const key = new THREE.DirectionalLight(0xfff3e0, 2.0);
      key.position.set(3, 5, 6);
      const fill = new THREE.DirectionalLight(0xffffff, 1.3);
      fill.position.set(-4, -3, 4);
      scene.add(hemi, key, fill);
      lights.push(hemi, key, fill);
    }

    const geometries = buildGeometries(initialSettings.geometryDetail);
    const colors = [0x2d3bff, 0xff5b22, 0xccff3b, 0xffa3dc, 0x111111, 0xdddddd];
    const maxShapes = initialSettings.shapeCount;
    const shapes: THREE.Mesh[] = [];
    const materials: THREE.Material[] = [];
    const timers: number[] = [];

    for (let i = 0; i < maxShapes; i++) {
      const k = i % 6;
      let material: THREE.Material;
      if (initialSettings.useSimpleMaterial) {
        material = new THREE.MeshPhongMaterial({
          color: colors[k],
          shininess: k === 5 ? 95 : 55,
          specular: k === 5 ? 0xffffff : 0x666666,
        });
      } else if (initialSettings.useClearcoat) {
        material = new THREE.MeshPhysicalMaterial({
          color: colors[k],
          roughness: k === 5 ? 0.12 : 0.2,
          metalness: k === 5 ? 1 : 0,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
        });
      } else {
        material = new THREE.MeshStandardMaterial({
          color: colors[k],
          roughness: k === 5 ? 0.16 : 0.25,
          metalness: k === 5 ? 0.82 : 0.05,
        });
      }
      materials.push(material);

      const mesh = new THREE.Mesh(geometries[i % 7], material);
      const userData: ShapeUserData = {
        b: 0.5 + (i % 3) * 0.2,
        on: 0,
        s: 0,
      };
      mesh.userData = userData;
      mesh.position.set((Math.random() - 0.5) * 8, -8, 0);
      scene.add(mesh);
      shapes.push(mesh);

      const timer = window.setTimeout(
        () => {
          userData.on = 1;
        },
        reducedMotion ? 0 : 500 + i * 90,
      );
      timers.push(timer);
    }

    let hw = 4;
    let hh = 3.8;
    let contextLost = false;
    let activeShapeLimit = maxShapes;
    let currentDprCap = initialSettings.maxDpr;
    let lastRenderTs = 0;
    let needsReducedRender = true;
    let lastReducedSec = -1;

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      motionRef.current.capabilities.isNarrowViewport = w < 860;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, currentDprCap));
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      hh = 12 * Math.tan((17.5 * Math.PI) / 360);
      hw = hh * camera.aspect;
      needsReducedRender = true;
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      enableCssFallback();
    };

    const handleContextRestored = () => {
      contextLost = false;
      canvas.style.display = '';
      document.body.classList.remove('gl-fallback');
      handleResize();
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      motionRef.current.capabilities.reducedMotion = reducedMotion;
      if (reducedMotion) {
        shapes.forEach((shape) => {
          (shape.userData as ShapeUserData).on = 1;
        });
        needsReducedRender = true;
      }
    };

    // Runtime adaptive downgrade helper checked by the unified loop
    let slowFramesStreak = 0;
    let lastSampleTs = 0;

    handleResize();
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);
    window.addEventListener('resize', handleResize, { passive: true });
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);

    renderTickRef.current = (ts: number) => {
      if (contextLost || document.hidden) {
        lastSampleTs = 0;
        return;
      }

      if (lastSampleTs > 0 && !reducedMotion) {
        const dt = ts - lastSampleTs;
        if (dt > 45 && dt < 500) {
          slowFramesStreak++;
          if (slowFramesStreak >= 8 && motionRef.current.profile !== 'low') {
            const nextProfile = stepDownProfile(motionRef.current.profile);
            const nextSettings = getProfileSettings(
              nextProfile,
              motionRef.current.capabilities,
            );
            motionRef.current.profile = nextProfile;
            motionRef.current.settings = nextSettings;
            document.documentElement.dataset.perf = nextProfile;
            currentDprCap = nextSettings.maxDpr;
            activeShapeLimit = Math.min(shapes.length, nextSettings.shapeCount);
            shapes.forEach((s, idx) => {
              s.visible = idx < activeShapeLimit;
            });
            renderer.setPixelRatio(
              Math.min(window.devicePixelRatio || 1, currentDprCap),
            );
            slowFramesStreak = 0;
          }
        } else {
          slowFramesStreak = Math.max(0, slowFramesStreak - 1);
        }
      }
      lastSampleTs = ts;

      const { sec, vel, mx, my, settings } = motionRef.current;

      if (reducedMotion) {
        const settled = shapes.every(
          (s, idx) => idx >= activeShapeLimit || (s.userData as ShapeUserData).s >= 0.45,
        );
        if (!needsReducedRender && settled && sec === lastReducedSec) {
          return;
        }
        lastReducedSec = sec;
      }

      const minInterval = 1000 / settings.targetFps;
      if (ts - lastRenderTs < minInterval - 1) {
        return;
      }
      lastRenderTs = ts;

      const t = ts / 1000;
      const mob = window.innerWidth < 860;
      const v = Math.max(-50, Math.min(50, vel));
      const layout = LAYOUTS[sec] ?? LAYOUTS[0];
      const lerpFactor = settings.profile === 'low' ? 0.12 : 0.07;
      let stillAnimatingReduced = false;

      for (let i = 0; i < activeShapeLimit; i++) {
        const mesh = shapes[i];
        const [fx, fy, z, sc] = layout(i, activeShapeLimit, mob);
        const u = mesh.userData as ShapeUserData;

        let gx = fx * hw + (reducedMotion ? 0 : Math.sin(t * 0.7 + i * 1.7) * 0.2);
        let gy = fy * hh + (reducedMotion ? 0 : Math.cos(t * 0.6 + i * 2.1) * 0.25);

        if (settings.enablePointerRepulsion && !reducedMotion) {
          const dx = mesh.position.x - mx * hw;
          const dy = mesh.position.y - my * hh;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 2.4) {
            const f = (2.4 - d) / 2.4;
            gx += (dx / d) * f * 1.8;
            gy += (dy / d) * f * 1.8;
          }
        }

        mesh.position.x += (gx - mesh.position.x) * lerpFactor;
        mesh.position.y += (gy - mesh.position.y) * lerpFactor;
        mesh.position.z += (z - mesh.position.z) * lerpFactor;

        const targetScale = u.on
          ? u.b * sc * (mob ? 0.7 : 1) * (1 + Math.abs(v) * 0.012)
          : 0;
        u.s += (targetScale - u.s) * 0.1;
        mesh.scale.setScalar(Math.max(0.001, u.s));

        if (reducedMotion && Math.abs(targetScale - u.s) > 0.01) {
          stillAnimatingReduced = true;
        }

        if (!reducedMotion) {
          mesh.rotation.x += 0.004 + v * 0.0035;
          mesh.rotation.y += 0.007 + v * 0.002;
        }
      }

      if (reducedMotion) {
        needsReducedRender = stillAnimatingReduced;
      }

      renderer.render(scene, camera);
    };

    return () => {
      renderTickRef.current = null;
      timers.forEach((id) => window.clearTimeout(id));
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      window.removeEventListener('resize', handleResize);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      lights.forEach((l) => scene.remove(l));
      envRT?.dispose();
      renderer.dispose();
    };
  }, [canvasRef, motionRef, renderTickRef]);
}
