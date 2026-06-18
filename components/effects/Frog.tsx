"use client";

import { useEffect, useRef } from "react";
import type * as THREE from "three";
import { sceneState } from "./sceneState";

type Waypoint = { p: number; x: number; y: number };

export function Frog() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      canvas.style.display = "none";
      return;
    }

    let disposed = false;
    let raf = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    const cleanups: (() => void)[] = [];

    const start = async () => {
      const THREE_NS = await import("three");
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
      if (disposed) return;

      renderer = new THREE_NS.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE_NS.NoToneMapping;
      renderer.outputColorSpace = THREE_NS.SRGBColorSpace;
      const scene = new THREE_NS.Scene();
      const camera = new THREE_NS.PerspectiveCamera(45, 1, 0.1, 100);
      camera.position.set(0, 0, 11);

      const frog = new THREE_NS.Group();
      scene.add(frog);
      const model = new THREE_NS.Group();
      frog.add(model);

      new GLTFLoader().load(
        "/minecraft_frog_green.glb",
        (gltf) => {
          const obj = gltf.scene;
          const bbox = new THREE_NS.Box3().setFromObject(obj);
          const size = new THREE_NS.Vector3();
          bbox.getSize(size);
          const center = new THREE_NS.Vector3();
          bbox.getCenter(center);
          obj.position.sub(center);
          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          obj.scale.setScalar(3.0 / maxDim);
          obj.traverse((o) => {
            const mesh = o as THREE.Mesh;
            const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
            if (mesh.isMesh && mat) {
              mat.metalness = 0;
              if (mat.roughness != null) mat.roughness = Math.min(1, mat.roughness + 0.15);
              if (mat.map) {
                mat.emissive = new THREE_NS.Color(0xffffff);
                mat.emissiveMap = mat.map;
                mat.emissiveIntensity = 0.32;
                mat.needsUpdate = true;
              }
            }
          });
          model.add(obj);
        },
        undefined,
        (err) => console.error("GLB load error", err)
      );

      scene.add(new THREE_NS.AmbientLight(0xc4d4de, 2.6));
      scene.add(new THREE_NS.HemisphereLight(0xbfe6cf, 0x0c160f, 1.8));
      const key = new THREE_NS.DirectionalLight(0xffffff, 3.0);
      key.position.set(2, 4, 6);
      scene.add(key);
      const p1 = new THREE_NS.PointLight(0x4ee98a, 36, 70, 1.6);
      p1.position.set(5, 6, 8);
      scene.add(p1);
      const p2 = new THREE_NS.PointLight(0xdd5e5e, 18, 70, 1.6);
      p2.position.set(-6, -2, 6);
      scene.add(p2);
      const p3 = new THREE_NS.PointLight(0xffffff, 22, 70, 1.6);
      p3.position.set(0, 4, 11);
      scene.add(p3);

      let ampX = 1;
      let heroScale = 0.9;
      let smallScale = 0.72;
      let waypoints: Waypoint[] = [];
      const resize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer!.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        ampX = w < 768 ? 0.48 : w < 1100 ? 0.82 : 1.0;
        heroScale = w < 768 ? 0.7 : 1.05;
        smallScale = w < 768 ? 0.56 : 0.84;
        waypoints = [
          { p: 0.0, x: 5.6, y: 2.2 },
          { p: 0.18, x: -6.6, y: 1.0 },
          { p: 0.4, x: 6.5, y: 0.5 },
          { p: 0.62, x: -6.4, y: 0.1 },
          { p: 0.82, x: 6.3, y: -0.3 },
          { p: 1.0, x: 0.0, y: -0.6 },
        ];
      };
      window.addEventListener("resize", resize);
      cleanups.push(() => window.removeEventListener("resize", resize));
      resize();

      const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
      const smooth = (k: number) => k * k * (3 - 2 * k);
      const pathAt = (p: number) => {
        const W = waypoints;
        for (let i = 0; i < W.length - 1; i++) {
          if (p <= W[i + 1].p) {
            const k = smooth((p - W[i].p) / Math.max(1e-4, W[i + 1].p - W[i].p));
            return { x: lerp(W[i].x, W[i + 1].x, k), y: lerp(W[i].y, W[i + 1].y, k) };
          }
        }
        return { x: W[W.length - 1].x, y: W[W.length - 1].y };
      };

      let t = 0;
      let curScale = heroScale;
      let curX = waypoints[0].x * ampX;
      let curY = waypoints[0].y;
      let lastScroll = window.scrollY;
      let vel = 0;
      let hop = 0;
      let intro = 0;
      let spin = 0;
      let contactHeading: HTMLElement | null = null;

      const INTRO_DUR = 1.7;
      const SPIN_FAST = 13;
      const SPIN_IDLE = 1.05;

      const loop = () => {
        t += 0.016;
        intro = Math.min(1, intro + 0.016 / INTRO_DUR);
        const introEase = 1 - Math.pow(1 - intro, 3);

        const maxScroll = Math.max(1, document.body.scrollHeight - window.innerHeight);
        const sy = window.scrollY;
        const p = sceneState.hasStage ? sceneState.sceneT : Math.min(1, Math.max(0, sy / maxScroll));
        const dv = sy - lastScroll;
        lastScroll = sy;
        vel += (Math.min(1, Math.abs(dv) / 55) - vel) * 0.12;
        hop += (vel - hop) * 0.15;

        const targetScale = heroScale + (smallScale - heroScale) * smooth(Math.min(1, p / 0.14));
        curScale += (targetScale - curScale) * 0.1;
        const grow = 0.04 + 0.96 * introEase;

        const wp = pathAt(p);
        let tx = wp.x * ampX;
        let ty = wp.y + Math.sin(t * 1.5) * 0.16;

        if (!contactHeading) contactHeading = document.querySelector("#contact h2");
        let besideBlend = 0;
        if (contactHeading && sceneState.activeIdx === sceneState.contactIdx) {
          const r = contactHeading.getBoundingClientRect();
          const cy = r.top + r.height / 2;
          const norm = cy / window.innerHeight;
          besideBlend = smooth(1 - Math.min(1, Math.abs(norm - 0.42) / 0.55));
          if (besideBlend > 0.001) {
            const Hworld = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 180 / 2);
            const halfW = (Hworld / 2) * camera.aspect;
            const ndcY = -((cy / window.innerHeight) * 2 - 1);
            const worldY = ndcY * (Hworld / 2);
            const frogHalf = 1.5 * curScale;
            const sideX = halfW - frogHalf - 0.35;
            tx = lerp(tx, sideX, besideBlend);
            ty = lerp(ty, worldY + Math.sin(t * 1.5) * 0.12, besideBlend);
          }
        }
        curX += (tx - curX) * 0.055;
        curY += (ty - curY) * 0.055;

        const s = curScale * grow;
        frog.scale.set(s * (1 + vel * 0.06), s * (1 + vel * 0.13), s);
        frog.position.x = curX;
        frog.position.y = curY + Math.abs(Math.sin(t * 6)) * hop * 0.7;

        const spinSpeed = lerp(SPIN_FAST, SPIN_IDLE, introEase) + vel * 2.2;
        spin += spinSpeed * 0.016;
        frog.rotation.y = spin;
        frog.rotation.x = Math.sin(t * 0.9) * 0.16;
        frog.rotation.z = Math.sin(t * 0.7) * 0.12;

        p1.intensity = 30 + vel * 26;
        canvas.style.opacity = (1 - Math.min(0.18, p * 0.45) + besideBlend * 0.18).toFixed(3);
        renderer!.render(scene, camera);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      cleanups.push(() => {
        scene.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
        });
        renderer?.dispose();
      });
    };

    start();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 1 }}
      aria-hidden="true"
    />
  );
}
