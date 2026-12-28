import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import type * as THREE from "three";
import HeroGyroscopeBackdrop, {
  type HeroControlMode,
} from "@/website/shared/visuals/HeroGyroscopeBackdrop";

type ControlMode = HeroControlMode;

const HORIZON_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HORIZON_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uChaos;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float dist = length(centered);

    // 透视控制面坐标网与同心量规环，失控时产生高频湍流扭曲
    vec2 warped = vUv * 26.0;
    warped.x += sin(vUv.y * 14.0 + uTime * 2.4) * (0.03 + uChaos * 0.72);
    warped.y += cos(vUv.x * 14.0 - uTime * 2.1) * (0.03 + uChaos * 0.72);

    vec2 grid = abs(fract(warped - 0.5) - 0.5) / fwidth(warped);
    float line = min(grid.x, grid.y);
    float gridMask = 1.0 - min(line, 1.0);

    float radial = abs(fract(dist * 5.0 - uTime * (0.18 + uChaos * 0.65)) - 0.5) / fwidth(dist * 5.0);
    float ringMask = (1.0 - min(radial, 1.0)) * 0.65;

    float fade = smoothstep(1.18, 0.08, dist);
    vec3 controlCol = mix(vec3(0.16, 0.68, 0.94), vec3(0.74, 0.95, 0.39), smoothstep(0.0, 0.9, dist));
    vec3 chaosCol = vec3(1.0, 0.36, 0.06);
    vec3 color = mix(controlCol, chaosCol, uChaos);

    float alpha = (gridMask * 0.85 + ringMask * 0.55) * fade * (0.16 + uChaos * 0.22);
    gl_FragColor = vec4(color, alpha);
  }
`;

function createGlowSpriteTexture(THREE: typeof import("three")): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.26, "rgba(255, 255, 255, 0.82)");
    grad.addColorStop(0.62, "rgba(255, 255, 255, 0.2)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * 序幕全屏 3D 主权陀螺控制面（Three.js + WebGL GLSL）
 * 控制面模式：三道立体陀螺尺度环（律 · 界 · 基）与透视地平线坐标网锁定高能光子流。
 * 无尺度模式：三道尺度环扩张失稳，光子流脱离测地线向四周散逸，直观演绎“第 70% 失控”。
 */
export default function HeroControlPlane3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<ControlMode>("control");
  const [mode, setMode] = useState<ControlMode>("control");
  const [webglReady, setWebglReady] = useState(() =>
    typeof window !== "undefined"
      ? !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches &&
        window.innerWidth >= 768
      : false
  );
  const [canvasActive, setCanvasActive] = useState(false);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => {
      setWebglReady(!e.matches);
      if (e.matches) setCanvasActive(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === "undefined" || !webglReady) return;

    let cancelled = false;
    let disposeScene: (() => void) | undefined;

    void import("three").then((THREE) => {
      if (cancelled) return;
      let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglReady(false));
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 8.6);

    // 1. 底部透视地平线控制坐标网（营造宏大空间景深）
    const gridUniforms = {
      uTime: { value: 0 },
      uChaos: { value: 0 },
    };
    const horizonPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 16, 1, 1),
      new THREE.ShaderMaterial({
        vertexShader: HORIZON_VERTEX_SHADER,
        fragmentShader: HORIZON_FRAGMENT_SHADER,
        uniforms: gridUniforms,
        transparent: true,
        depthWrite: false,
      })
    );
    horizonPlane.rotation.x = -Math.PI * 0.36;
    horizonPlane.position.set(0, -2.55, -2.2);
    scene.add(horizonPlane);

    // 2. 三道立体陀螺尺度环（01 代码为律 / 02 规格为界 / 03 知识为基）
    const ringSpecs = [
      { radius: 2.65, tube: 0.016, color: 0xbef264, tiltX: 1.08, tiltY: 0.22, speed: 0.22 },
      { radius: 3.38, tube: 0.014, color: 0x38bdf8, tiltX: -0.82, tiltY: 0.52, speed: -0.17 },
      { radius: 4.12, tube: 0.012, color: 0x818cf8, tiltX: 1.32, tiltY: -0.38, speed: 0.13 },
    ];

    const gyroGroup = new THREE.Group();
    gyroGroup.position.set(0, 0.1, -0.8);
    scene.add(gyroGroup);

    const gyroRings = ringSpecs.map((spec) => {
      const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 12, 144);
      const mat = new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: 0.58,
        blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(spec.tiltX, spec.tiltY, 0);
      gyroGroup.add(mesh);
      return { spec, geo, mat, mesh };
    });

    // 3. 贯通画幅的三束宽幅流光光纤
    const WIRE_SEGMENTS = 150;
    const wireConfigs = [
      { yOffset: 2.05, amp: 0.45, zBase: -0.5, color: 0x38bdf8, speed: 0.25 },
      { yOffset: -1.95, amp: 0.5, zBase: -0.25, color: 0xbef264, speed: 0.3 },
      { yOffset: 0.08, amp: 2.55, zBase: -1.25, color: 0x818cf8, speed: 0.19 },
    ];

    const wireObjects = wireConfigs.map((cfg) => {
      const positions = new Float32Array((WIRE_SEGMENTS + 1) * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.46,
        blending: THREE.AdditiveBlending,
      });
      const line = new THREE.Line(geo, mat);
      scene.add(line);
      return { cfg, geo, mat, line };
    });

    // 4. 沿尺度环与光纤巡航的 210 颗高能算力光子（失控时脱离轨道剧烈散射）
    const glowTex = createGlowSpriteTexture(THREE);
    const ORBIT_PULSES = 120;
    const WIRE_PULSES = 90;
    const TOTAL_PULSES = ORBIT_PULSES + WIRE_PULSES;
    const pulsePositions = new Float32Array(TOTAL_PULSES * 3);
    const pulseColors = new Float32Array(TOTAL_PULSES * 3);
    const pulseMeta = Array.from({ length: TOTAL_PULSES }, (_, idx) => ({
      isOrbit: idx < ORBIT_PULSES,
      channelIdx: idx % 3,
      phase: (idx * 0.6180339887) % 1,
      speed: 0.065 + ((idx * 19) % 13) * 0.0075,
      chaosSeed: idx * 1.73 + 0.5,
      radialSpread: 1.4 + ((idx * 23) % 17) * 0.24,
    }));

    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePositions, 3));
    pulseGeo.setAttribute("color", new THREE.BufferAttribute(pulseColors, 3));
    const pulseMat = new THREE.PointsMaterial({
      size: 0.3,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pulsePoints = new THREE.Points(pulseGeo, pulseMat);
    scene.add(pulsePoints);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * -2;
    };
    container.addEventListener("pointermove", onPointerMove);

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onResize = () => {
      if (!container || !renderer) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let chaosMix = 0;
    const startMs = performance.now();
    const controlColors = [
      new THREE.Color(0xbef264),
      new THREE.Color(0x38bdf8),
      new THREE.Color(0xa78bfa),
    ];
    const chaosColor = new THREE.Color(0xff6b00);
    const tmpColor = new THREE.Color();
    const orbitVec = new THREE.Vector3();

    const evalWirePoint = (
      wireIdx: number,
      u: number,
      t: number,
      chaos: number,
      out: { x: number; y: number; z: number }
    ) => {
      const cfg = wireConfigs[wireIdx];
      const x = (u - 0.5) * 17.5;
      const smoothWave =
        cfg.yOffset +
        Math.sin(u * Math.PI * 2.0 + t * cfg.speed + wireIdx * 1.4) * cfg.amp +
        Math.cos(u * Math.PI * 3.0 - t * 0.18) * 0.22;

      const chaosWave =
        Math.sin(u * 28.0 + t * 5.6 + wireIdx * 2.1) * 1.45 +
        Math.cos(u * 43.0 - t * 4.8) * 0.85;

      out.x = x;
      out.y = smoothWave + chaosWave * chaos;
      out.z =
        cfg.zBase +
        Math.cos(u * Math.PI * 2.0 + t * 0.35 + wireIdx) * 0.48 +
        Math.sin(u * 18.0 + t * 3.8) * 0.72 * chaos;
    };

    const tmpPt = { x: 0, y: 0, z: 0 };

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || !renderer) return;

      const t = (performance.now() - startMs) * 0.001;
      const targetChaos = modeRef.current === "chaos" ? 1 : 0;
      chaosMix += (targetChaos - chaosMix) * 0.065;

      gridUniforms.uTime.value = t;
      gridUniforms.uChaos.value = chaosMix;

      camera.position.x += (pointerX * 0.48 - camera.position.x) * 0.05;
      camera.position.y += (0.15 + pointerY * 0.28 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, -0.4);

      // 更新三道立体陀螺尺度环：锁定态精密公转，失控态外扩震颤并褪为暗红告警态
      gyroRings.forEach((gr, rIdx) => {
        const wobble = chaosMix * Math.sin(t * 7.5 + rIdx * 2.1) * 0.22;
        gr.mesh.rotation.x = gr.spec.tiltX + Math.sin(t * 0.28 + rIdx) * 0.08 + wobble;
        gr.mesh.rotation.y = gr.spec.tiltY + t * gr.spec.speed * (1 + chaosMix * 2.4);
        gr.mesh.rotation.z = t * gr.spec.speed * 0.65;
        const expand = 1 + chaosMix * (0.42 + rIdx * 0.16);
        gr.mesh.scale.setScalar(expand);
        gr.mat.color.lerpColors(controlColors[rIdx], chaosColor, chaosMix);
        gr.mat.opacity = 0.56 * (1 - chaosMix * 0.68);
      });

      // 更新光纤束
      wireObjects.forEach((wo, wIdx) => {
        const posAttr = wo.geo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i <= WIRE_SEGMENTS; i++) {
          evalWirePoint(wIdx, i / WIRE_SEGMENTS, t, chaosMix, tmpPt);
          posAttr.setXYZ(i, tmpPt.x, tmpPt.y, tmpPt.z);
        }
        posAttr.needsUpdate = true;
        wo.mat.color.lerpColors(controlColors[(wIdx + 1) % 3], chaosColor, chaosMix);
        wo.mat.opacity = 0.42 + chaosMix * 0.24;
      });

      // 更新 210 颗光子脉冲
      const pAttr = pulseGeo.getAttribute("position") as THREE.BufferAttribute;
      const cAttr = pulseGeo.getAttribute("color") as THREE.BufferAttribute;
      for (let i = 0; i < TOTAL_PULSES; i++) {
        const m = pulseMeta[i];
        const u = (m.phase + t * m.speed * (1 + chaosMix * 2.1)) % 1;

        if (m.isOrbit) {
          const ring = gyroRings[m.channelIdx];
          const angle = u * Math.PI * 2;
          orbitVec.set(
            Math.cos(angle) * ring.spec.radius,
            Math.sin(angle) * ring.spec.radius,
            0
          );
          orbitVec.applyEuler(ring.mesh.rotation);
          orbitVec.multiplyScalar(ring.mesh.scale.x);
          orbitVec.add(gyroGroup.position);

          const burstX = Math.cos(t * 3.1 + m.chaosSeed) * m.radialSpread * chaosMix;
          const burstY = Math.sin(t * 3.7 + m.chaosSeed * 1.3) * m.radialSpread * 0.85 * chaosMix;
          const burstZ = Math.sin(t * 2.9 + m.chaosSeed * 0.7) * 1.8 * chaosMix;

          pAttr.setXYZ(i, orbitVec.x + burstX, orbitVec.y + burstY, orbitVec.z + burstZ);
        } else {
          evalWirePoint(m.channelIdx, u, t, chaosMix, tmpPt);
          const scatterY = Math.sin(t * 6.2 + m.chaosSeed) * 0.85 * chaosMix;
          const scatterZ = Math.cos(t * 5.1 + m.chaosSeed) * 0.75 * chaosMix;
          pAttr.setXYZ(i, tmpPt.x, tmpPt.y + scatterY, tmpPt.z + scatterZ);
        }

        tmpColor.lerpColors(controlColors[m.channelIdx], chaosColor, chaosMix);
        cAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
      }
      pAttr.needsUpdate = true;
      cAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };
    animate();
    queueMicrotask(() => setCanvasActive(true));

    disposeScene = () => {
      queueMicrotask(() => setCanvasActive(false));
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      container.removeEventListener("pointermove", onPointerMove);
      observer.disconnect();
      glowTex.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      horizonPlane.geometry.dispose();
      (horizonPlane.material as THREE.Material).dispose();
      for (const gr of gyroRings) {
        gr.geo.dispose();
        gr.mat.dispose();
      }
      for (const wo of wireObjects) {
        wo.geo.dispose();
        wo.mat.dispose();
      }
      renderer?.dispose();
    };
    });

    return () => {
      cancelled = true;
      disposeScene?.();
    };
  }, [webglReady]);

  return (
    <div className="relative w-full h-full min-h-[calc(100svh-100px)] lg:min-h-[calc(100svh-64px)] bg-[#050507] overflow-hidden flex flex-col justify-between">
      {/* 0ms 瞬开高精度星环底图：在 WebGL 首帧就绪前与减弱动画模式下常驻展示 */}
      <HeroGyroscopeBackdrop mode={mode} />

      {/* 3D 陀螺尺度环与地平线舞台（就绪后平滑淡入覆盖） */}
      {webglReady && (
        <div
          ref={containerRef}
          className={`absolute inset-0 w-full h-full transition-opacity duration-700 ${
            canvasActive ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {/* 光学暗角：既保留四周陀螺尺度环高对比光泽，又确保中央宣言文字清晰可读 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_44%,rgba(5,5,7,0.74)_0%,rgba(5,5,7,0.34)_48%,rgba(5,5,7,0.88)_100%)]"
      />

      {/* 顶部建筑感刻度角标 */}
      <div className="pointer-events-none relative z-20 max-w-6xl w-full mx-auto px-5 sm:px-8 pt-5 hidden sm:flex items-center justify-between text-[10px] font-mono tracking-[0.22em] uppercase text-white/38">
        <span>+ SCALE 01: LAW // SCALE 02: SPEC // SCALE 03: VAULT</span>
        <span>
          {mode === "control"
            ? "SYSTEM STATE: DETERMINISTIC HARNESS"
            : "SYSTEM STATE: 70% ENTROPY DRIFT"}
        </span>
      </div>

      {/* 底部实时遥测与双态交互控制台 */}
      <div className="relative z-20 max-w-6xl w-full mx-auto px-4 sm:px-8 pb-5 sm:pb-7 pt-4 flex flex-wrap items-center justify-center sm:justify-between gap-3">
        <div
          className={`hidden sm:inline-flex items-center gap-2.5 px-4 py-2 rounded-full border backdrop-blur-md text-[11px] font-mono transition-colors ${
            mode === "control"
              ? "border-[#bef264]/35 bg-black/70 text-white/90"
              : "border-[#ff6b00]/55 bg-[#170905]/85 text-[#ffd7ba]"
          }`}
        >
          {mode === "control" ? (
            <ShieldCheck className="w-3.5 h-3.5 text-[#bef264] shrink-0" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 text-[#ff6b00] shrink-0" />
          )}
          <span>
            {mode === "control"
              ? "CODING EVERYTHING · 三道尺度环锁定 · 跨轮次一致性 99.4%"
              : "第 70% 临界崩溃 · 尺度解除后算力四散漂移 · 一致性跌至 18.2%"}
          </span>
        </div>

        <div className="inline-flex rounded-full border border-white/20 bg-black/75 backdrop-blur-md p-1 text-[10px] sm:text-[11px] font-mono shadow-lg">
          {(
            [
              { id: "control", label: "代码控制面（锁定尺度）" },
              { id: "chaos", label: "试试去掉 3 道尺度？" },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`relative px-3 sm:px-4 py-1.5 rounded-full cursor-pointer transition-colors whitespace-nowrap ${
                  active ? "text-black font-bold" : "text-white/75 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hero-3d-mode-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 rounded-full shadow-xs ${
                      tab.id === "chaos" ? "bg-[#ff8c38]" : "bg-[#bef264]"
                    }`}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
