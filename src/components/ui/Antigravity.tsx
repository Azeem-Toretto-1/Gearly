"use client";

import { useEffect, useRef, type RefObject } from "react";
import "./Antigravity.css";

export interface AntigravityProps {
  /** Container element observed for offscreen pausing (defaults to canvas wrapper) */
  regionRef?: RefObject<HTMLElement | null>;
  /** Desktop particle count (mobile automatically scales down) */
  count?: number;
  /** Interaction radius in CSS pixels */
  magnetRadius?: number;
  /** Particle size multiplier */
  particleSize?: number;
  /** Gentle drift speed */
  waveSpeed?: number;
  /** Enable click ripple wave */
  clickRipple?: boolean;
  className?: string;
}

const VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aPosition;
layout(location = 1) in float aSize;
layout(location = 2) in float aAlpha;
layout(location = 3) in vec3 aColor;

uniform vec2 uResolution;
uniform float uPixelRatio;

out float vAlpha;
out vec3 vColor;

void main() {
  vec2 clip = (aPosition / uResolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = aSize * uPixelRatio;
  vAlpha = aAlpha;
  vColor = aColor;
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in float vAlpha;
in vec3 vColor;

out vec4 fragColor;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float dist = length(uv);
  if (dist > 0.5) discard;

  float core = smoothstep(0.5, 0.08, dist);
  float glow = exp(-dist * 5.2) * 0.65;
  float alpha = (core * 0.85 + glow) * vAlpha;

  fragColor = vec4(vColor * alpha, alpha);
}
`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGL2RenderingContext) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

interface Particle {
  nx: number;
  ny: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  baseSize: number;
  baseAlpha: number;
  r: number;
  g: number;
  b: number;
}

interface Ripple {
  x: number;
  y: number;
  age: number;
}

const PALETTE: Array<[number, number, number, number]> = [
  // Electric Lime #C6FF3D (primary)
  [0.776, 1.0, 0.239, 0.65],
  // Muted Electric Lime #8FB82E
  [0.561, 0.722, 0.18, 0.2],
  // Cool Slate #9297A3 / #F5F5F5
  [0.573, 0.592, 0.639, 0.1],
  [0.961, 0.961, 0.961, 0.05],
];

function pickColor(): [number, number, number] {
  const roll = Math.random();
  let acc = 0;
  for (const [r, g, b, weight] of PALETTE) {
    acc += weight;
    if (roll <= acc) return [r, g, b];
  }
  return [0.776, 1.0, 0.239];
}

/**
 * Shared WebGL2 Antigravity particle field for GEARLY's 6 product sections.
 * Uses a single canvas, pauses when offscreen or tab-hidden, respects
 * prefers-reduced-motion, and never blocks pointer or scroll interactions.
 */
export function Antigravity({
  regionRef,
  count = 210,
  magnetRadius = 175,
  particleSize = 1,
  waveSpeed = 0.55,
  clickRipple = true,
  className = "",
}: AntigravityProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const program = createProgram(gl);
    if (!program) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isMobileViewport = window.innerWidth < 768;
    const particleCount = isMobileViewport
      ? Math.max(60, Math.round(count * 0.42))
      : count;

    const particles: Particle[] = Array.from({ length: particleCount }, () => {
      const [r, g, b] = pickColor();
      return {
        nx: Math.random(),
        ny: Math.random(),
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.9,
        baseSize: (2.6 + Math.random() * 4.4) * particleSize,
        baseAlpha: 0.24 + Math.random() * 0.46,
        r,
        g,
        b,
      };
    });

    // Interleaved float32 buffer: [x, y, size, alpha, r, g, b] = 7 floats
    const STRIDE_FLOATS = 7;
    const vertexData = new Float32Array(particleCount * STRIDE_FLOATS);
    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    if (!vao || !vbo) {
      gl.deleteProgram(program);
      return;
    }

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, vertexData.byteLength, gl.DYNAMIC_DRAW);

    const bytesPerStride = STRIDE_FLOATS * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, bytesPerStride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, bytesPerStride, 8);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, bytesPerStride, 12);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 3, gl.FLOAT, false, bytesPerStride, 16);
    gl.bindVertexArray(null);

    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uPixelRatio = gl.getUniformLocation(program, "uPixelRatio");

    let width = 1;
    let height = 1;
    let dpr = 1;
    let rafId = 0;
    let lastTime = 0;
    let elapsed = 0;
    let isRegionVisible = true;
    let isTabVisible = document.visibilityState !== "hidden";
    let isLost = false;

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };
    const ripples: Ripple[] = [];

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const maxDpr = width < 768 ? 1 : 1.5;
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const nextW = Math.max(1, Math.round(width * dpr));
      const nextH = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
    };

    const drawFrame = (now: number) => {
      rafId = 0;
      if (isLost || !isRegionVisible || !isTabVisible) return;

      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      if (!reducedMotion) {
        elapsed += dt * waveSpeed;
      }

      // Advance click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        ripples[i].age += dt;
        if (ripples[i].age > 1.35) {
          ripples.splice(i, 1);
        }
      }

      const radiusSq = magnetRadius * magnetRadius;
      const damp = Math.exp(-dt * 7.5);

      for (let i = 0; i < particleCount; i++) {
        const p = particles[i];
        const driftX = reducedMotion
          ? 0
          : Math.sin(elapsed * p.speed + p.phase) * 16;
        const driftY = reducedMotion
          ? 0
          : Math.cos(elapsed * p.speed * 0.85 + p.phase * 1.3) * 14;

        const homeX = p.nx * width + driftX;
        const homeY = p.ny * height + driftY;

        let fx = 0;
        let fy = 0;
        let sizeBoost = 1;
        let alphaBoost = 1;

        if (!reducedMotion && pointer.active) {
          const dx = homeX + p.ox - pointer.x;
          const dy = homeY + p.oy - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const norm = 1 - dist / magnetRadius;
            // Smooth ring-like attraction/repulsion: repel near center, gently attract at rim
            const force =
              dist < magnetRadius * 0.48 ? norm * 38 : -norm * 14;
            fx += (dx / dist) * force;
            fy += (dy / dist) * force;
            sizeBoost += norm * 0.45;
            alphaBoost += norm * 0.42;
          }
        }

        if (!reducedMotion && ripples.length > 0) {
          for (let rIdx = 0; rIdx < ripples.length; rIdx++) {
            const rip = ripples[rIdx];
            const ringR = rip.age * 360;
            const dx = homeX + p.ox - rip.x;
            const dy = homeY + p.oy - rip.y;
            const dist = Math.hypot(dx, dy) || 1;
            const band = Math.abs(dist - ringR);
            if (band < 70) {
              const strength = (1 - band / 70) * (1 - rip.age / 1.35);
              fx += (dx / dist) * strength * 42;
              fy += (dy / dist) * strength * 42;
              alphaBoost += strength * 0.55;
            }
          }
        }

        p.vx = (p.vx + fx * dt * 14) * damp;
        p.vy = (p.vy + fy * dt * 14) * damp;
        p.ox = (p.ox + p.vx * dt * 12) * Math.exp(-dt * 3.2);
        p.oy = (p.oy + p.vy * dt * 12) * Math.exp(-dt * 3.2);

        const idx = i * STRIDE_FLOATS;
        vertexData[idx] = homeX + p.ox;
        vertexData[idx + 1] = homeY + p.oy;
        vertexData[idx + 2] = p.baseSize * sizeBoost;
        vertexData[idx + 3] = Math.min(0.92, p.baseAlpha * alphaBoost);
        vertexData[idx + 4] = p.r;
        vertexData[idx + 5] = p.g;
        vertexData[idx + 6] = p.b;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(program);
      gl.uniform2f(uResolution, width, height);
      gl.uniform1f(uPixelRatio, dpr);

      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertexData);
      gl.drawArrays(gl.POINTS, 0, particleCount);
      gl.bindVertexArray(null);

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const startLoop = () => {
      if (rafId || isLost || !isRegionVisible || !isTabVisible) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(drawFrame);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !isRegionVisible) return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointer.x = x;
      pointer.y = y;
      pointer.active = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!clickRipple || reducedMotion || !isRegionVisible) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, select")) return;
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        ripples.push({ x, y, age: 0 });
        if (ripples.length > 3) ripples.shift();
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibilityChange = () => {
      isTabVisible = document.visibilityState !== "hidden";
      if (isTabVisible) startLoop();
      else stopLoop();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      isLost = true;
      stopLoop();
    };

    const observeTarget = regionRef?.current ?? container;
    const intersection = new IntersectionObserver(
      (entries) => {
        isRegionVisible = entries.some((entry) => entry.isIntersecting);
        if (isRegionVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0 }
    );
    intersection.observe(observeTarget);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion) {
        drawFrame(performance.now());
      }
    });
    resizeObserver.observe(container);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);
    canvas.addEventListener("webglcontextlost", onContextLost);

    resize();
    startLoop();

    return () => {
      stopLoop();
      intersection.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      if (!gl.isContextLost()) {
        gl.deleteBuffer(vbo);
        gl.deleteVertexArray(vao);
        gl.deleteProgram(program);
      }
    };
  }, [regionRef, count, magnetRadius, particleSize, waveSpeed, clickRipple]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`gearly-antigravity ${className}`.trim()}
    >
      <canvas ref={canvasRef} className="gearly-antigravity__canvas" />
    </div>
  );
}
