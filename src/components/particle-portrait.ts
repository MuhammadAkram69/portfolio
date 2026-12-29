import {
  BufferAttribute,
  BufferGeometry,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";

const DESKTOP_COUNT = 42000;
const MOBILE_COUNT = 15000;
const MOBILE_WIDTH = 768;
/** Pixels darker than this share of full brightness are skipped. */
const MIN_BRIGHTNESS = 0.06;
const MAX_OPACITY = 0.9;

const STIFFNESS = 38;
const DAMPING = 9;
const DRIFT_PX = 0.9;
/** Drift and opacity while the points float as dust. */
const DUST_DRIFT_PX = 16;
const DUST_OPACITY = 0.6;
/** Dust fades in, floats, then gathers into the portrait. */
const FADE_SECONDS = 0.9;
const FLOAT_SECONDS = 1.3;
const FLOAT_SECONDS_NO_INTRO = 0.5;
const GATHER_SECONDS = 2;
/** Share of the hero scrolled when the portrait is fully dust again. */
const SCATTER_SCROLL = 0.5;
const REPEL_FORCE = 5200;

const vertexShader = `
  attribute float opacity;
  uniform float size;
  uniform float fade;
  varying float vOpacity;
  void main() {
    vOpacity = opacity * fade;
    gl_PointSize = size;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  varying float vOpacity;
  void main() {
    float edge = 1.0 - smoothstep(0.35, 0.5, length(gl_PointCoord - 0.5));
    gl_FragColor = vec4(vec3(0.957), vOpacity * edge);
  }
`;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

type Sample = { x: number; y: number; brightness: number };

function readPixels(image: HTMLImageElement, width: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(
    1,
    Math.round((width * image.naturalHeight) / image.naturalWidth),
  );
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("2D canvas unavailable");
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);

  const samples: Sample[] = [];
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const i = (y * canvas.width + x) * 4;
      const luminance =
        (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      const brightness = (luminance * data[i + 3]) / 255;
      if (brightness < MIN_BRIGHTNESS) continue;
      // Thin out dim areas, so more of the points describe the face.
      if (Math.random() > 0.12 + brightness * 1.6) continue;
      samples.push({
        x: (x + 0.25 + Math.random() * 0.5) / canvas.width,
        y: (y + 0.25 + Math.random() * 0.5) / canvas.height,
        brightness,
      });
    }
  }
  return { samples, columns: canvas.width };
}

/** Samples the image at the resolution that yields the wanted point count. */
export function sampleImage(image: HTMLImageElement) {
  const count = window.innerWidth < MOBILE_WIDTH ? MOBILE_COUNT : DESKTOP_COUNT;
  const probeWidth = 120;
  const probe = readPixels(image, probeWidth).samples.length;
  if (probe === 0) throw new Error("Portrait has no visible pixels");
  return readPixels(image, probeWidth * Math.sqrt(count / probe));
}

type Options = {
  /** Fills the hero; the canvas is added here. */
  stage: HTMLElement;
  /** Source pixels, and the box the portrait is drawn in. */
  image: HTMLImageElement;
  sampled: ReturnType<typeof sampleImage>;
  /** Draw the finished portrait without any movement. */
  still: boolean;
  onLost: () => void;
};

export function createParticlePortrait({
  stage,
  image,
  sampled: { samples, columns },
  still,
  onLost,
}: Options) {
  const count = samples.length;
  // Near the top rather than the maximum, so stray highlights don't dim the rest.
  const sorted = samples.map((s) => s.brightness).sort((a, b) => a - b);
  const brightest = sorted[Math.floor((count - 1) * 0.97)];

  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 2);
  const homes = new Float32Array(count * 2);
  const phases = new Float32Array(count);
  // Where each point floats as dust, as a share of the stage.
  const dust = new Float32Array(count * 2).map(() => Math.random());
  const opacities = new Float32Array(count);
  samples.forEach((sample, i) => {
    phases[i] = Math.random() * Math.PI * 2;
    // Measured from the cutoff, so edges fade out instead of ending abruptly.
    opacities[i] =
      Math.min(
        1,
        (sample.brightness - MIN_BRIGHTNESS) /
          Math.max(brightest - MIN_BRIGHTNESS, 0.01),
      ) * MAX_OPACITY;
  });

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { depth: false });
  if (!context) throw new Error("WebGL unavailable");
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";

  const geometry = new BufferGeometry();
  const positionAttribute = new BufferAttribute(positions, 3);
  geometry.setAttribute("position", positionAttribute);
  geometry.setAttribute("opacity", new BufferAttribute(opacities, 1));
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { size: { value: 1 }, fade: { value: still ? 1 : 0 } },
    transparent: true,
    depthTest: false,
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  const scene = new Scene();
  scene.add(points);
  // One unit is one CSS pixel, with y pointing down like the DOM.
  const camera = new OrthographicCamera(0, 1, 0, 1, -1, 1);

  let width = 0;
  let height = 0;

  const layout = () => {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.right = width;
    camera.bottom = height;
    camera.updateProjectionMatrix();

    // Same box as the static image: bottom aligned and centred.
    const boxWidth = image.offsetWidth;
    const boxHeight = image.offsetHeight;
    const left = (width - boxWidth) / 2;
    const top = height - boxHeight;
    for (let i = 0; i < count; i++) {
      homes[i * 2] = left + samples[i].x * boxWidth;
      homes[i * 2 + 1] = top + samples[i].y * boxHeight;
    }
    material.uniforms.size.value = (boxWidth / columns) * 0.95 * ratio;
  };

  const settle = () => {
    for (let i = 0; i < count; i++) {
      positions[i * 3] = homes[i * 2];
      positions[i * 3 + 1] = homes[i * 2 + 1];
    }
    positionAttribute.needsUpdate = true;
  };

  const render = () => renderer.render(scene, camera);

  const pointer = { x: 0, y: 0, active: false };
  let elapsed = 0;

  let floatSeconds = FLOAT_SECONDS_NO_INTRO;

  const step = (dt: number) => {
    elapsed += dt;
    const gathered = clamp((elapsed - floatSeconds) / GATHER_SECONDS);
    const scrolled = clamp(window.scrollY / (height * SCATTER_SCROLL));
    // 1 is all dust, 0 is the finished portrait.
    const spread = Math.max(1 - gathered, scrolled);
    material.uniforms.fade.value =
      clamp(elapsed / FADE_SECONDS) * (1 - spread * (1 - DUST_OPACITY));
    const damping = Math.exp(-DAMPING * dt);
    const radius = Math.min(130, width * 0.2);

    for (let i = 0; i < count; i++) {
      const p = i * 3;
      const h = i * 2;
      const phase = phases[i];
      // Points leave and arrive at slightly different times.
      const own = clamp(spread * 1.5 - (phase / (Math.PI * 2)) * 0.5);
      const mix = own * own * (3 - 2 * own);
      const drift = DRIFT_PX + (DUST_DRIFT_PX - DRIFT_PX) * mix;
      const targetX =
        homes[h] +
        (dust[h] * width - homes[h]) * mix +
        Math.sin(elapsed * 0.8 + phase) * drift;
      const targetY =
        homes[h + 1] +
        (dust[h + 1] * height - homes[h + 1]) * mix +
        Math.cos(elapsed * 0.6 + phase * 1.7) * drift;
      let forceX = (targetX - positions[p]) * STIFFNESS;
      let forceY = (targetY - positions[p + 1]) * STIFFNESS;

      if (pointer.active) {
        const dx = positions[p] - pointer.x;
        const dy = positions[p + 1] - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < radius) {
          const push = (REPEL_FORCE * (1 - distance / radius)) / distance;
          forceX += dx * push;
          forceY += dy * push;
        }
      }

      velocities[h] = (velocities[h] + forceX * dt) * damping;
      velocities[h + 1] = (velocities[h + 1] + forceY * dt) * damping;
      positions[p] += velocities[h] * dt;
      positions[p + 1] += velocities[h + 1] * dt;
    }
    positionAttribute.needsUpdate = true;
  };

  let frame = 0;
  let lastTime = 0;
  let onScreen = true;

  const tick = (time: number) => {
    frame = requestAnimationFrame(tick);
    const flags = document.documentElement.dataset;
    // Wait for the intro title to settle before the dust appears.
    if (flags.loader) {
      floatSeconds = FLOAT_SECONDS;
      return;
    }
    if (flags.skip) floatSeconds = FLOAT_SECONDS_NO_INTRO;
    const dt = Math.min((time - lastTime) / 1000, 1 / 30);
    lastTime = time;
    step(dt);
    render();
  };

  const updateRunning = () => {
    const shouldRun = !still && onScreen && !document.hidden;
    if (shouldRun && !frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!shouldRun && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const listeners = new AbortController();
  const { signal } = listeners;

  const resizeObserver = new ResizeObserver(() => {
    layout();
    if (still) settle();
    render();
  });
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    updateRunning();
  });

  const dispose = () => {
    listeners.abort();
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    cancelAnimationFrame(frame);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };

  layout();
  if (still) settle();
  else {
    for (let i = 0; i < count; i++) {
      positions[i * 3] = dust[i * 2] * width;
      positions[i * 3 + 1] = dust[i * 2 + 1] * height;
    }
  }

  canvas.addEventListener(
    "webglcontextlost",
    () => {
      dispose();
      onLost();
    },
    { signal },
  );
  document.addEventListener("visibilitychange", updateRunning, { signal });

  if (!still) {
    // The stage ignores pointer events, so listen on the section around it.
    const area = stage.parentElement ?? stage;
    area.addEventListener(
      "pointermove",
      (event) => {
        const rect = stage.getBoundingClientRect();
        pointer.x = event.clientX - rect.left;
        pointer.y = event.clientY - rect.top;
        pointer.active = true;
      },
      { signal },
    );
    const release = () => {
      pointer.active = false;
    };
    area.addEventListener("pointerleave", release, { signal });
    area.addEventListener("pointercancel", release, { signal });
  }

  stage.append(canvas);
  resizeObserver.observe(stage);
  visibilityObserver.observe(stage);
  updateRunning();

  return dispose;
}
