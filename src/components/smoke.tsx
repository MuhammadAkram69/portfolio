"use client";

import { useEffect, useRef } from "react";

const FRAME_MS = 1000 / 30;
/** Drawn small and stretched: smoke is soft, and this keeps it cheap. */
const RESOLUTION = 0.4;

const vertexSource = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const fragmentSource = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
out vec4 color;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float layers(vec2 p) {
  float sum = 0.0, weight = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += weight * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    weight *= 0.5;
  }
  return sum;
}
void main() {
  vec2 p = gl_FragCoord.xy / size.y * 2.4;
  float t = time * 0.045;
  vec2 a = vec2(layers(p + t), layers(p + vec2(5.2, 1.3) - t));
  vec2 b = vec2(layers(p + 3.2 * a + vec2(1.7, 9.2) + t * 0.7),
                layers(p + 3.2 * a + vec2(8.3, 2.8) - t * 0.6));
  float v = layers(p + 3.4 * b);
  float wisps = pow(1.0 - abs(2.0 * v - 0.95), 7.0);
  float light = 0.02 + 0.13 * wisps * smoothstep(0.25, 0.75, a.x + 0.25 * b.y);
  color = vec4(vec3(light), 1.0);
}`;

function createSmoke(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const size = gl.getUniformLocation(program, "size");
  const time = gl.getUniformLocation(program, "time");

  return (seconds: number) => {
    const width = Math.max(1, Math.round(canvas.clientWidth * RESOLUTION));
    const height = Math.max(1, Math.round(canvas.clientHeight * RESOLUTION));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(size, width, height);
    gl.uniform1f(time, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** Slow smoke. Still with reduced motion; paused when out of view. */
export function Smoke() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Set up on first sight: compiling the shader is slow.
    let draw: ReturnType<typeof createSmoke> | undefined;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let onScreen = false;
    let frame = 0;
    let last = 0;
    let seconds = 20;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS - 2) return;
      seconds += Math.min(now - last, 100) / 1000;
      last = now;
      draw?.(seconds);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (!onScreen || document.hidden) return;
      if (draw === undefined) draw = createSmoke(canvas);
      if (!draw) return;
      if (motion.matches) draw(seconds);
      else frame = requestAnimationFrame(tick);
    };

    const visibility = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        update();
      },
      { rootMargin: "300px" },
    );
    const resize = new ResizeObserver(() => {
      if (onScreen) draw?.(seconds);
    });
    visibility.observe(canvas);
    resize.observe(canvas);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", update);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 size-full"
    />
  );
}
