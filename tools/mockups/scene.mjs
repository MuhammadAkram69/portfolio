/**
 * Laptop on a concrete surface, rendered in the browser by render.mjs.
 *
 * Each picture is the average of many renders. The lights move a little every
 * time, which adds up to soft shadows, and the camera shifts by less than a
 * pixel, which smooths the edges.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";

RectAreaLightUniformsLib.init();

const BODY = { width: 3.2, depth: 2.2, height: 0.085, radius: 0.13 };
const FEET = 0.025;
const TOP = FEET + BODY.height;
const HINGE_Z = -BODY.depth / 2 + 0.03;

// Repeatable randomness, so the same input always gives the same picture.
let seed = 7;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const canvasOf = (width, height) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext("2d")];
};

function roundedRect(width, height, radius) {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.absarc(x + width - radius, y + radius, radius, -Math.PI / 2, 0);
  shape.lineTo(x + width, y + height - radius);
  shape.absarc(x + width - radius, y + height - radius, radius, 0, Math.PI / 2);
  shape.lineTo(x + radius, y + height);
  shape.absarc(x + radius, y + height - radius, radius, Math.PI / 2, Math.PI);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5);
  return shape;
}

/** Rounded plate in the XY plane, from z = 0 to z = thickness. */
function plate(width, height, thickness, radius, bevel = 0.014) {
  const geometry = new THREE.ExtrudeGeometry(
    roundedRect(width - bevel * 2, height - bevel * 2, radius),
    {
      depth: thickness - bevel * 2,
      bevelEnabled: true,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 5,
      curveSegments: 20,
    },
  );
  return geometry.translate(0, 0, bevel);
}

const flat = (width, height, radius) =>
  new THREE.ShapeGeometry(roundedRect(width, height, radius), 16);

const metal = new THREE.MeshStandardMaterial({
  color: 0x6d6e72,
  metalness: 1,
  roughness: 0.36,
});
const darkMetal = new THREE.MeshStandardMaterial({
  color: 0x1a1a1c,
  metalness: 0.8,
  roughness: 0.5,
});
const black = new THREE.MeshStandardMaterial({ color: 0x030303, roughness: 0.85 });
const keycap = new THREE.MeshStandardMaterial({ color: 0x060607, roughness: 0.5, envMapIntensity: 0.35 });
const bezel = new THREE.MeshStandardMaterial({ color: 0x020203, roughness: 0.18 });
const trackpad = new THREE.MeshStandardMaterial({
  color: 0x5c5d61,
  metalness: 1,
  roughness: 0.46,
});

const KEY_ROWS = [
  [["esc", 1.5], ..."123456789012".split("").map((n, i) => [`F${i + 1}`, 1]), ["", 1]],
  [..."`1234567890-=".split("").map((k) => [k, 1]), ["delete", 1.5]],
  [["tab", 1.5], ..."QWERTYUIOP[]".split("").map((k) => [k, 1]), ["\\", 1]],
  [["caps", 1.75], ..."ASDFGHJKL;'".split("").map((k) => [k, 1]), ["return", 1.75]],
  [["shift", 2.25], ..."ZXCVBNM,./".split("").map((k) => [k, 1]), ["shift", 2.25]],
  [["fn", 1], ["ctrl", 1], ["alt", 1], ["cmd", 1.25], ["", 5], ["cmd", 1.25], ["alt", 1], ["<", 1], ["^", 1], [">", 1]],
];

function keyboard() {
  const group = new THREE.Group();
  const width = 2.74;
  const unit = width / 14.5;
  const rowDepth = 0.176;
  const depth = rowDepth * KEY_ROWS.length;
  const well = new THREE.Mesh(flat(width + 0.05, depth + 0.05, 0.04), black);
  well.rotation.x = -Math.PI / 2;
  well.position.y = 0.0012;
  well.receiveShadow = true;
  group.add(well);

  const scale = 700;
  const [canvas, context] = canvasOf(width * scale, depth * scale);
  context.fillStyle = "#c9c9cc";
  context.textAlign = "center";
  context.textBaseline = "middle";
  KEY_ROWS.forEach((row, r) => {
    let left = 0;
    for (const [label, units] of row) {
      const x = (left + units / 2) * unit;
      const z = (r + 0.5) * rowDepth;
      const key = new THREE.Mesh(
        new RoundedBoxGeometry(units * unit - 0.024, 0.022, rowDepth - 0.024, 3, 0.009),
        keycap,
      );
      key.position.set(x - width / 2, 0.011, z - depth / 2);
      key.castShadow = true;
      key.receiveShadow = true;
      group.add(key);
      context.font = `500 ${label.length > 1 ? 24 : 42}px sans-serif`;
      context.fillText(label, x * scale, z * scale);
      left += units;
    }
  });
  const legends = new THREE.CanvasTexture(canvas);
  legends.colorSpace = THREE.SRGBColorSpace;
  legends.anisotropy = 16;
  const labels = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({ map: legends, transparent: true, roughness: 0.6 }),
  );
  labels.rotation.x = -Math.PI / 2;
  labels.position.y = 0.0228;
  group.add(labels);
  return group;
}

/** Average colour of a screen, for the glow it throws on the keyboard. */
function averageColor(image) {
  const [, context] = canvasOf(1, 1);
  context.drawImage(image, 0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
}

/** Light caught by the glass; much stronger on a dark screen. */
function screenGlare(strength) {
  const [canvas, context] = canvasOf(512, 320);
  const gradient = context.createLinearGradient(0, 40, 330, 230);
  gradient.addColorStop(0, `rgba(255,244,226,${strength})`);
  gradient.addColorStop(0.5, `rgba(255,244,226,${strength * 0.4})`);
  gradient.addColorStop(1, "rgba(255,244,226,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 320);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** `brightness` above 1 is for dark interfaces; it also weakens the glare. */
async function laptop({
  screen,
  brightness = 1,
  x = 0,
  z = 0,
  yaw = 0,
  open = 108,
}) {
  const group = new THREE.Group();
  const add = (parent, geometry, material, position = [0, 0, 0], shadow = true) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  add(
    group,
    plate(BODY.width, BODY.depth, BODY.height, BODY.radius).rotateX(-Math.PI / 2),
    metal,
    [0, FEET, 0],
  );
  add(group, new THREE.BoxGeometry(2.9, FEET, 1.9), black, [0, FEET / 2, 0]);

  const keys = keyboard();
  keys.position.set(0, TOP, HINGE_Z + 0.72);
  group.add(keys);

  const padZ = 0.67;
  add(group, flat(1.266, 0.736, 0.05).rotateX(-Math.PI / 2), black, [0, TOP + 0.0008, padZ], false);
  add(group, flat(1.254, 0.724, 0.045).rotateX(-Math.PI / 2), trackpad, [0, TOP + 0.0016, padZ], false);

  // Finger notch, and ports on the left side.
  add(group, new RoundedBoxGeometry(0.46, 0.022, 0.04, 3, 0.01), darkMetal, [0, TOP - 0.006, BODY.depth / 2 - 0.012]);
  for (const [portZ, length] of [[-0.78, 0.11], [-0.58, 0.075], [-0.44, 0.075]]) {
    add(group, new RoundedBoxGeometry(0.02, 0.028, length, 3, 0.009), black, [-BODY.width / 2 + 0.006, FEET + BODY.height * 0.52, portZ], false);
  }
  add(group, new THREE.CylinderGeometry(0.034, 0.034, 2.7, 24).rotateZ(Math.PI / 2), darkMetal, [0, TOP - 0.004, HINGE_Z]);

  const lid = new THREE.Group();
  lid.position.set(0, TOP + 0.012, HINGE_Z);
  lid.rotation.x = -THREE.MathUtils.degToRad(open - 90);
  group.add(lid);
  const lidHeight = 2.08;
  add(lid, plate(BODY.width, lidHeight, 0.052, BODY.radius), metal, [0, lidHeight / 2, -0.052]);
  add(lid, flat(BODY.width - 0.03, lidHeight - 0.03, BODY.radius - 0.012), bezel, [0, lidHeight / 2, 0.0012], false);

  const screenSize = [3.05, 3.05 / 1.6];
  const screenY = lidHeight - 0.062 - screenSize[1] / 2;
  if (screen) {
    const texture = await new THREE.TextureLoader().loadAsync(screen);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 16;
    add(
      lid,
      new THREE.PlaneGeometry(...screenSize),
      new THREE.MeshBasicMaterial({ map: texture, color: new THREE.Color().setScalar(0.72 * brightness) }),
      [0, screenY, 0.0024],
      false,
    );
    const glow = new THREE.RectAreaLight(averageColor(texture.image), 0.6, ...screenSize);
    glow.position.set(0, screenY, 0.02);
    glow.rotation.y = Math.PI;
    lid.add(glow);
  }
  add(
    lid,
    new THREE.PlaneGeometry(...screenSize),
    new THREE.MeshBasicMaterial({
      map: screenGlare(screen ? 0.09 / brightness ** 2 : 0.22),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    [0, screenY, 0.0036],
    false,
  );

  group.position.set(x, 0, z);
  group.rotation.y = THREE.MathUtils.degToRad(yaw);
  return group;
}

/** Cloudy grey with fine grain, like cast concrete. */
function concrete(size = 1024) {
  const [canvas, context] = canvasOf(size, size);
  context.fillStyle = "#808080";
  context.fillRect(0, 0, size, size);
  for (const [cells, alpha] of [[5, 0.5], [13, 0.4], [37, 0.3], [110, 0.22], [420, 0.2], [1024, 0.16]]) {
    const [noise, noiseContext] = canvasOf(cells, cells);
    const pixels = noiseContext.createImageData(cells, cells);
    for (let i = 0; i < pixels.data.length; i += 4) {
      pixels.data.fill(60 + random() * 140, i, i + 3);
      pixels.data[i + 3] = 255;
    }
    noiseContext.putImageData(pixels, 0, 0);
    context.globalAlpha = alpha;
    context.imageSmoothingQuality = "high";
    context.drawImage(noise, 0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.MirroredRepeatWrapping;
  texture.anisotropy = 16;
  return texture;
}

function room() {
  const group = new THREE.Group();
  const surface = (repeat, color, bumpScale) => {
    const map = concrete();
    map.repeat.set(repeat, repeat);
    return new THREE.MeshStandardMaterial({
      color,
      map,
      bumpMap: map,
      bumpScale,
      roughness: 0.78,
      envMapIntensity: 0.25,
    });
  };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), surface(5, 0x57534d, 3));
  floor.rotation.x = -Math.PI / 2;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), surface(2.5, 0x4d4a45, 1));
  wall.position.set(0, 7, -5);
  floor.receiveShadow = wall.receiveShadow = true;
  group.add(floor, wall);
  return group;
}

/** Dark studio with softboxes: what the metal reflects. */
function studio(renderer) {
  const scene = new THREE.Scene();
  scene.add(
    new THREE.Mesh(
      new THREE.BoxGeometry(20, 12, 20),
      new THREE.MeshBasicMaterial({ color: 0x0b0a09, side: THREE.BackSide }),
    ),
  );
  const softbox = (width, height, position, color, power) => {
    const box = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(power),
        side: THREE.DoubleSide,
      }),
    );
    box.position.set(...position);
    box.lookAt(0, 0, 0);
    scene.add(box);
  };
  softbox(5, 4, [-8, 4, -2], 0xffe6c4, 7);
  softbox(9, 1.4, [0, 5, -8], 0xfff1df, 7.5);
  softbox(1.2, 6, [9, 2, 1], 0xd6e2ff, 2.2);
  softbox(6, 2.5, [1, 5.7, 5], 0xffffff, 0.6);
  softbox(8, 0.7, [-2, 0.9, 9], 0xfff1df, 1.6);
  return new THREE.PMREMGenerator(renderer).fromScene(scene, 0.02).texture;
}

const fullScreenVertex = `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const fullScreen = (options) => {
  const scene = new THREE.Scene();
  const material = new THREE.ShaderMaterial({
    vertexShader: fullScreenVertex,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    ...options,
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
  return { scene, material };
};

window.renderMockup = async ({ laptops, camera: view = {}, width, height, passes }) => {
  seed = 7;
  const renderer = new THREE.WebGLRenderer({ preserveDrawingBuffer: true });
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  scene.environment = studio(renderer);
  scene.environmentIntensity = 0.75;
  scene.add(room());
  for (const item of laptops) scene.add(await laptop(item));

  // Warm key light from behind on the left; its position moves every pass.
  const key = new THREE.SpotLight(0xffe8cb, 170, 0, 0.5, 1, 2);
  key.target.position.set(-1.5, 0, 0);
  const washLight = new THREE.SpotLight(0xffe6c8, 20, 0, 0.7, 1, 2);
  washLight.position.set(-3.4, 1.4, -1.6);
  washLight.target.position.set(-2.4, 2.3, -5);
  // Faint light from everywhere, one direction per pass.
  const sky = new THREE.DirectionalLight(0xe8ecff, 0.1);
  for (const light of [key, sky]) {
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    light.shadow.bias = -0.0004;
    light.shadow.normalBias = 0.012;
    scene.add(light, light.target);
  }
  scene.add(washLight, washLight.target);
  Object.assign(sky.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, far: 20 });
  Object.assign(key.shadow.camera, { near: 1, far: 18 });

  const camera = new THREE.PerspectiveCamera(view.fov ?? 27, width / height, 0.5, 60);
  camera.position.set(...(view.position ?? [0.3, 2.35, 7.7]));
  camera.lookAt(...(view.target ?? [0, 0.86, 0]));

  const single = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType });
  const sum = new THREE.WebGLRenderTarget(width, height, {
    type: THREE.FloatType,
    depthBuffer: false,
  });
  const flatCamera = new THREE.Camera();
  const add = fullScreen({
    uniforms: { image: { value: single.texture }, weight: { value: 1 / passes } },
    fragmentShader: `
      uniform sampler2D image; uniform float weight; varying vec2 vUv;
      void main() { gl_FragColor = vec4(texture2D(image, vUv).rgb * weight, 1.0); }`,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
  });

  renderer.setClearColor(0x000000, 1);
  renderer.setRenderTarget(sum);
  renderer.clear();
  renderer.autoClear = true;
  for (let i = 0; i < passes; i++) {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * 0.75;
    key.position.set(-4.3 + Math.cos(angle) * radius, 4.6 + Math.sin(angle) * radius, -1.9 + (random() - 0.5));
    const around = random() * Math.PI * 2;
    const up = Math.sqrt(random()) * 0.92 + 0.08;
    const out = Math.sqrt(1 - up * up);
    sky.position.set(Math.cos(around) * out * 9, up * 9, Math.sin(around) * out * 9);
    camera.setViewOffset(width, height, random() - 0.5, random() - 0.5, width, height);
    renderer.setRenderTarget(single);
    renderer.render(scene, camera);
    renderer.setRenderTarget(sum);
    renderer.autoClear = false;
    renderer.render(add.scene, flatCamera);
    renderer.autoClear = true;
    // Let the desktop draw between passes.
    if (i % 4 === 3) await new Promise((resolve) => setTimeout(resolve, 0));
  }

  const develop = fullScreen({
    uniforms: { image: { value: sum.texture }, exposure: { value: view.exposure ?? 1.12 } },
    fragmentShader: `
      uniform sampler2D image; uniform float exposure; varying vec2 vUv;
      float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec3 c = texture2D(image, vUv).rgb * exposure;
        // Straight up to 0.65, then a soft roll-off.
        vec3 high = 0.65 + 0.35 * (1.0 - exp(-(c - 0.65) / 0.35));
        c = mix(c, high, step(0.65, c));
        // Fade the borders to the page background.
        vec2 d = abs(vUv - 0.5) * 2.0;
        float edge = 1.0 - smoothstep(0.45, 1.0, pow(pow(d.x, 2.6) + pow(d.y, 2.6), 1.0 / 2.6));
        c = mix(vec3(0.0015, 0.0015, 0.0018), c, edge);
        c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
        gl_FragColor = vec4(c + (grain(gl_FragCoord.xy) - 0.5) * 0.012, 1.0);
      }`,
  });
  renderer.setRenderTarget(null);
  renderer.render(develop.scene, flatCamera);
  const data = renderer.domElement.toDataURL("image/png");
  renderer.dispose();
  renderer.forceContextLoss();
  return data;
};
