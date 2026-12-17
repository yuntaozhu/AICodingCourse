import { useEffect, useRef } from "react";
import * as THREE from "three";

export type MobiusActiveSide = "left" | "right";

interface ThreeMobiusCanvasProps {
  accentHex?: string;
  activeSide?: MobiusActiveSide;
}

function createCircleParticleTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.42, "rgba(255, 255, 255, 0.9)");
  grad.addColorStop(0.78, "rgba(255, 255, 255, 0.22)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Closed 3D figure-8 CatmullRomCurve3 aligned with the 6 honeycomb modules:
 * Center(0,0) -> Core(-1.02,+1.44) -> Senses(-2.02,0) -> Body(-1.02,-1.44)
 * -> Center(0,0) -> Logic(+1.02,+1.44) -> Hands(+2.02,0) -> Will(+1.02,-1.44) -> Center
 */
function createFigureEightCurve(): THREE.CatmullRomCurve3 {
  const controlPoints = [
    new THREE.Vector3(0, 0, 0.24), // Center crossing (front)
    new THREE.Vector3(-1.02, 1.44, 0.14), // 01 Core
    new THREE.Vector3(-2.02, 0, -0.06), // 03 Senses
    new THREE.Vector3(-1.02, -1.44, -0.18), // 04 Body
    new THREE.Vector3(0, 0, -0.24), // Center crossing (back)
    new THREE.Vector3(1.02, 1.44, -0.12), // 02 Logic
    new THREE.Vector3(2.02, 0, 0.08), // 05 Hands
    new THREE.Vector3(1.02, -1.44, 0.18), // 06 Will
  ];
  return new THREE.CatmullRomCurve3(controlPoints, true, "catmullrom", 0.5);
}

function getRibbonPoint(
  curve: THREE.CatmullRomCurve3,
  t: number,
  vOffset: number,
  target: THREE.Vector3,
): void {
  const p = curve.getPointAt(t % 1);
  const tangent = curve.getTangentAt(t % 1).normalize();
  const refUp = new THREE.Vector3(0, 0, 1);
  const normal = new THREE.Vector3().crossVectors(tangent, refUp);
  if (normal.lengthSq() < 1e-4) {
    normal.set(1, 0, 0);
  } else {
    normal.normalize();
  }
  const binormal = new THREE.Vector3()
    .crossVectors(tangent, normal)
    .normalize();

  // 180-deg Mobius twist over one full figure-8 cycle (PI * t)
  const twist = Math.PI * (t % 1);
  const cosTw = Math.cos(twist);
  const sinTw = Math.sin(twist);

  const offsetDir = new THREE.Vector3()
    .addScaledVector(normal, cosTw)
    .addScaledVector(binormal, sinTw);

  target.copy(p).addScaledVector(offsetDir, vOffset);
}

interface ParticleData {
  geometry: THREE.BufferGeometry;
  baseColors: Float32Array;
  sides: Uint8Array; // 0 = left loop, 1 = right loop
}

function buildFigureEightMobiusParticles(
  curve: THREE.CatmullRomCurve3,
  uCount: number,
  vCount: number,
): ParticleData {
  const total = uCount * vCount;
  const positions = new Float32Array(total * 3);
  const colors = new Float32Array(total * 3);
  const baseColors = new Float32Array(total * 3);
  const sides = new Uint8Array(total);

  const leftA = new THREE.Color("#0284C7"); // sky-600
  const leftB = new THREE.Color("#059669"); // emerald-600
  const rightA = new THREE.Color("#4F46E5"); // indigo-600
  const rightB = new THREE.Color("#0E7490"); // cyan-700
  const tempColor = new THREE.Color();
  const pt = new THREE.Vector3();

  const pseudoRand = (seed: number) => {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  for (let i = 0; i < uCount; i++) {
    const t = i / uCount;
    const isRight = t >= 0.5 ? 1 : 0;

    if (isRight === 0) {
      tempColor.lerpColors(leftA, leftB, t / 0.5);
    } else {
      tempColor.lerpColors(rightA, rightB, (t - 0.5) / 0.5);
    }

    // Widen in open channels, slightly focus near center crossing
    const halfWidth = 0.28 + 0.14 * Math.abs(Math.sin(t * Math.PI * 2));

    for (let j = 0; j < vCount; j++) {
      const idx = i * vCount + j;
      const vNorm = (j / (vCount - 1)) * 2 - 1;
      const jitterT = (pseudoRand(idx * 3 + 1) - 0.5) * 0.004;
      const jitterV = (pseudoRand(idx * 3 + 2) - 0.5) * 0.07;
      const tVal = (t + jitterT + 1) % 1;
      const vVal = (vNorm + jitterV) * halfWidth;

      getRibbonPoint(curve, tVal, vVal, pt);

      positions[idx * 3] = pt.x;
      positions[idx * 3 + 1] = pt.y;
      positions[idx * 3 + 2] =
        pt.z + (pseudoRand(idx * 3 + 3) - 0.5) * 0.03;

      const edgeBoost = Math.abs(vNorm) > 0.78 ? 1.12 : 0.94;
      const r = Math.min(1, tempColor.r * edgeBoost);
      const g = Math.min(1, tempColor.g * edgeBoost);
      const b = Math.min(1, tempColor.b * edgeBoost);

      baseColors[idx * 3] = r;
      baseColors[idx * 3 + 1] = g;
      baseColors[idx * 3 + 2] = b;
      colors[idx * 3] = r;
      colors[idx * 3 + 1] = g;
      colors[idx * 3 + 2] = b;
      sides[idx] = isRight;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return { geometry, baseColors, sides };
}

export default function ThreeMobiusCanvas({
  accentHex = "#0369A1",
  activeSide = "left",
}: ThreeMobiusCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeSideRef = useRef<MobiusActiveSide>(activeSide);
  const pulseColorRef = useRef<THREE.Color>(new THREE.Color(accentHex));

  useEffect(() => {
    activeSideRef.current = activeSide;
  }, [activeSide]);

  useEffect(() => {
    pulseColorRef.current.set(accentHex);
  }, [accentHex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    const group = new THREE.Group();
    scene.add(group);

    const curve = createFigureEightCurve();
    const particleTex = createCircleParticleTexture();
    const { geometry: particleGeo, baseColors, sides } =
      buildFigureEightMobiusParticles(curve, 240, 12);

    const particleMat = new THREE.PointsMaterial({
      size: 0.095,
      map: particleTex ?? undefined,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const particlePoints = new THREE.Points(particleGeo, particleMat);
    group.add(particlePoints);

    // Subtle single-edge Mobius guide line (4*PI / 2 cycles to close cleanly)
    const edgePts: THREE.Vector3[] = [];
    const tmpEdge = new THREE.Vector3();
    for (let i = 0; i <= 320; i++) {
      const u = i / 320;
      const t = u % 1;
      const sign = u < 0.5 ? 1 : 1; // double cover for closed edge
      const halfW = 0.28 + 0.14 * Math.abs(Math.sin(t * Math.PI * 2));
      getRibbonPoint(curve, t, sign * halfW * (i >= 160 ? -1 : 1), tmpEdge);
      edgePts.push(tmpEdge.clone());
    }
    const edgeGeo = new THREE.BufferGeometry().setFromPoints(edgePts);
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.16,
    });
    const edgeLine = new THREE.Line(edgeGeo, edgeMat);
    group.add(edgeLine);

    // 14 brighter flowing energy particles gliding along the figure-8 Mobius loop
    const streamCount = 14;
    const streamPositions = new Float32Array(streamCount * 3);
    const streamGeo = new THREE.BufferGeometry();
    streamGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(streamPositions, 3),
    );
    const streamMat = new THREE.PointsMaterial({
      size: 0.175,
      map: particleTex ?? undefined,
      color: pulseColorRef.current,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const streamPoints = new THREE.Points(streamGeo, streamMat);
    group.add(streamPoints);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0 && renderer) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let isDisposed = false;
    let isPaused = false;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clock = new THREE.Clock();
    const tmpPt = new THREE.Vector3();
    let currentLeftWeight = activeSideRef.current === "left" ? 1 : 0.38;
    let currentRightWeight = activeSideRef.current === "right" ? 1 : 0.38;

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime();

      // Gentle 3D tilt breathing without breaking alignment with the 6 hex nodes
      group.rotation.x = Math.sin(elapsed * 0.45) * 0.045;
      group.rotation.y = Math.cos(elapsed * 0.35) * 0.045;

      const targetLeft = activeSideRef.current === "left" ? 1.08 : 0.36;
      const targetRight = activeSideRef.current === "right" ? 1.08 : 0.36;
      currentLeftWeight += (targetLeft - currentLeftWeight) * 0.08;
      currentRightWeight += (targetRight - currentRightWeight) * 0.08;

      const colorAttr = particleGeo.getAttribute(
        "color",
      ) as THREE.BufferAttribute;
      const arr = colorAttr.array as Float32Array;
      for (let i = 0; i < sides.length; i++) {
        const w = sides[i] === 0 ? currentLeftWeight : currentRightWeight;
        // Fade toward bright slate-white when dimmed so light bg stays clean
        arr[i * 3] = Math.min(1, baseColors[i * 3] * w + (1 - w) * 0.72);
        arr[i * 3 + 1] = Math.min(
          1,
          baseColors[i * 3 + 1] * w + (1 - w) * 0.78,
        );
        arr[i * 3 + 2] = Math.min(
          1,
          baseColors[i * 3 + 2] * w + (1 - w) * 0.85,
        );
      }
      colorAttr.needsUpdate = true;

      streamMat.color.copy(pulseColorRef.current);

      const posAttr = streamGeo.getAttribute(
        "position",
      ) as THREE.BufferAttribute;
      for (let i = 0; i < streamCount; i++) {
        // Focus more energy particles on the active hemisphere loop
        const isActiveLoopParticle = i < 10;
        const baseSpeed = isActiveLoopParticle ? 0.14 : 0.09;
        const rawPhase = (elapsed * baseSpeed + i / streamCount) % 1;
        const t = isActiveLoopParticle
          ? activeSideRef.current === "left"
            ? (rawPhase * 0.5) % 1
            : (0.5 + rawPhase * 0.5) % 1
          : rawPhase;

        const vOffset = Math.sin(rawPhase * Math.PI * 4 + i) * 0.18;
        getRibbonPoint(curve, t, vOffset, tmpPt);
        posAttr.setXYZ(i, tmpPt.x, tmpPt.y, tmpPt.z);
      }
      posAttr.needsUpdate = true;

      renderer?.render(scene, camera);
    };

    const animate = () => {
      if (isDisposed || isPaused) return;
      renderFrame();
      rafId = window.requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (isDisposed || prefersReducedMotion) return;
      if (!isPaused && rafId !== 0) return;
      isPaused = false;
      clock.start();
      animate();
    };

    const stopLoop = () => {
      isPaused = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Loop runs only while the canvas is in view AND the document/tab is visible.
    let isInView = true;
    const isDocumentHidden = () => typeof document !== "undefined" && document.hidden;

    const syncLoopState = () => {
      if (isDisposed || prefersReducedMotion) return;
      if (isDocumentHidden() || !isInView) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    if (prefersReducedMotion) {
      renderFrame();
    } else if (isDocumentHidden()) {
      // Mounted in a background tab: stay paused until the tab becomes visible.
      isPaused = true;
    } else {
      animate();
    }

    const supportsContentVisibility =
      typeof document !== "undefined" &&
      "contentVisibility" in document.documentElement.style;

    const handleVisibilityStateChange = (ev: Event) => {
      const skipped = (ev as Event & { skipped?: boolean }).skipped;
      isInView = !skipped;
      syncLoopState();
    };

    const handleDocumentVisibilityChange = () => {
      syncLoopState();
    };

    let intersectionObserver: IntersectionObserver | null = null;
    if (!prefersReducedMotion) {
      document.addEventListener("visibilitychange", handleDocumentVisibilityChange);
      if (supportsContentVisibility) {
        container.addEventListener("contentvisibilityautostatechange", handleVisibilityStateChange);
      } else if (typeof IntersectionObserver !== "undefined") {
        intersectionObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              isInView = entry.isIntersecting;
              syncLoopState();
            }
          },
          { rootMargin: "200px" }
        );
        intersectionObserver.observe(container);
      }
    }

    return () => {
      isDisposed = true;
      stopLoop();
      document.removeEventListener("visibilitychange", handleDocumentVisibilityChange);
      container.removeEventListener("contentvisibilityautostatechange", handleVisibilityStateChange);
      intersectionObserver?.disconnect();
      resizeObserver.disconnect();
      particleGeo.dispose();
      particleMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      streamGeo.dispose();
      streamMat.dispose();
      particleTex?.dispose();
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="deferred-canvas pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
