import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  PerspectiveCamera,
  Plane,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
} from 'three';
import { fragmentShader, vertexShader } from './shaders';

export interface FieldOptions {
  reducedMotion: boolean;
  /** Called once if WebGL fails at any point, so the page can fall back to CSS light. */
  onFail: () => void;
  /** Called a few times a second with live, measured numbers for the telemetry panels. */
  onStats?: (stats: FieldStats) => void;
}

export interface FieldStats {
  particles: number;
  frameMs: number;
  probe: [number, number] | null;
  phase: 'forming' | 'organism' | 'streaming' | 'data surface';
}

export interface FieldHandle {
  destroy: () => void;
}

const FOV = 35;
const CAMERA_Z = 7;

/** Deterministic random numbers, so the organism has the same shape on every visit. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function particleBudget(): number {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (small || coarse) return 7000;
  if (cores <= 4) return 14000;
  return 24000;
}

/** An ordered surface, like a plotted dataset: the organism's destination on scroll. */
function buildLattice(count: number, wide: boolean, random: () => number): Float32Array {
  const out = new Float32Array(count * 4);
  // Four particles share each point, so the surface reads as a sparse dot matrix.
  const points = Math.floor(count / 4);
  const cols = Math.round(Math.sqrt(points * (wide ? 2.4 : 1.2)));
  const rows = Math.ceil(points / cols);
  const halfWidth = wide ? 4.4 : 2.2;
  // Shuffle slot order so random particles fly to random slots: chaos into order.
  const slots = Array.from({ length: count }, (_, i) => i % points);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [slots[i], slots[j]] = [slots[j] as number, slots[i] as number];
  }
  for (let i = 0; i < count; i++) {
    const slot = slots[i] as number;
    const u = (slot % cols) / (cols - 1);
    const v = Math.floor(slot / cols) / Math.max(rows - 1, 1);
    const x = (u - 0.5) * 2 * halfWidth;
    const depth = v * 4.0;
    const h =
      0.26 * Math.sin(x * 0.9 + 0.6) * Math.cos(depth * 1.2) +
      0.13 * Math.sin(x * 2.3 + depth * 1.7) +
      0.07 * Math.cos(x * 4.1 - depth);
    // A slope rising away from the viewer, so the surface is seen from above.
    const y = -1.7 + v * 2.1 + h;
    const z = 0.9 - v * 3.4;
    out.set([x, y, z, h], i * 4);
  }
  return out;
}

export function createField(canvas: HTMLCanvasElement, options: FieldOptions): FieldHandle {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    options.onFail();
    return { destroy() {} };
  }
  renderer.setClearColor(0x000000, 0);

  const wide = () => window.innerWidth / window.innerHeight >= 1.15;
  const random = mulberry32(1517);
  const count = particleBudget();

  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = random();
  const geometry = new BufferGeometry();
  // Positions are computed in the shader; this attribute only sizes the draw call.
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 4));
  geometry.setAttribute('aLattice', new BufferAttribute(buildLattice(count, wide(), random), 4));

  const uniforms = {
    uTime: { value: 0 },
    uIntro: { value: options.reducedMotion ? 1 : 0 },
    uMorph: { value: 0 },
    uOffset: { value: new Vector3() },
    uBodyScale: { value: 1 },
    uPointer: { value: new Vector3(99, 99, 0) },
    uProbe: { value: 0 },
    uPulse: { value: new Vector4(0, 0, 0, 99) },
    uLamp: { value: new Vector3(3.4, 2.6, 2.2) },
    uScale: { value: 1 },
    uFocus: { value: CAMERA_Z },
    uFade: { value: 1 },
  };

  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
    premultipliedAlpha: true,
  });

  const points = new Points(geometry, material);
  points.frustumCulled = false;
  const scene = new Scene();
  scene.add(points);
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.set(0, 0, CAMERA_Z);

  let dpr = Math.min(window.devicePixelRatio || 1, wide() ? 1.75 : 1.5);

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uScale.value = (h * dpr) / (2 * Math.tan((FOV * Math.PI) / 360));
    // The organism is the glowing core the name is set around: centred,
    // fitted to whichever of width or height is tighter.
    const halfWidth = Math.tan((FOV * Math.PI) / 360) * CAMERA_Z * camera.aspect;
    const halfHeight = Math.tan((FOV * Math.PI) / 360) * CAMERA_Z;
    if (camera.aspect >= 1.15) {
      uniforms.uOffset.value.set(0, 0.25, -0.6);
      uniforms.uBodyScale.value = Math.min(1.05, (halfHeight * 0.78) / 1.1);
    } else {
      uniforms.uOffset.value.set(0, 0.35, -0.4);
      uniforms.uBodyScale.value = Math.min(1, (halfWidth * 0.9) / 1.45);
    }
    // The lamp hangs above and in front of the organism, wherever it sits.
    const s = uniforms.uBodyScale.value;
    uniforms.uLamp.value.copy(uniforms.uOffset.value).add(new Vector3(1.4 * s, 1.5 * s, 2.0));
  }
  resize();

  // --- input: the probe follows the pointer with a little lag, and fades when idle
  const raycaster = new Raycaster();
  const plane = new Plane(new Vector3(0, 0, 1), 0);
  const ndc = new Vector2();
  const target = new Vector3(99, 99, 0);
  const hit = new Vector3();
  let lastMove = -10;
  let parallaxX = 0;
  let parallaxY = 0;

  function toWorld(clientX: number, clientY: number): Vector3 | null {
    ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    return raycaster.ray.intersectPlane(plane, hit);
  }

  const onMove = (e: PointerEvent) => {
    const p = toWorld(e.clientX, e.clientY);
    if (!p) return;
    target.copy(p);
    lastMove = clock;
    parallaxX = ndc.x;
    parallaxY = ndc.y;
  };
  const onDown = (e: PointerEvent) => {
    if ((e.target as Element | null)?.closest('a, button, input, label, summary')) return;
    if (uniforms.uMorph.value > 0.5) return;
    const p = toWorld(e.clientX, e.clientY);
    if (!p) return;
    uniforms.uPulse.value.set(p.x, p.y, 0, 0);
    target.copy(p);
    lastMove = clock;
  };

  // --- scroll: progress from the hero into the "What I do" section
  let morphTarget = 0;
  let fadeTarget = 1;
  function readScroll() {
    const practice = document.getElementById('practice');
    if (!practice) return;
    const rect = practice.getBoundingClientRect();
    const vh = window.innerHeight;
    morphTarget = Math.min(Math.max((vh * 1.05 - rect.top) / (vh * 0.95), 0), 1);
    fadeTarget = Math.min(Math.max(rect.bottom / (vh * 0.55), 0), 1);
    // Behind the projects it steps back, so it never competes with what they say.
    const hero = document.getElementById('top')?.getBoundingClientRect();
    if (hero) {
      const past = Math.min(Math.max((vh * 0.55 - hero.bottom) / (vh * 0.5), 0), 1);
      fadeTarget *= 1 - 0.68 * past * (1 - morphTarget);
      // On a narrow screen the body sits squarely behind the name, so it dims there too.
      if (!wide()) fadeTarget *= 1 - 0.45 * (1 - morphTarget);
    }
  }
  readScroll();

  // --- frame loop
  let clock = 0;
  let last = performance.now();
  let raf = 0;
  let running = false;
  let introStart = -1;
  const frameTimes: number[] = [];
  let downgrades = 0;

  function frame(now: number) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    clock += dt;
    if (introStart < 0) introStart = clock;

    const u = uniforms;
    u.uTime.value = clock;
    if (u.uIntro.value < 1) u.uIntro.value = Math.min((clock - introStart) / 2.8, 1);
    u.uPulse.value.w += dt;

    const sensing = clock - lastMove < 1.6 ? 1 : 0;
    u.uProbe.value += (sensing - u.uProbe.value) * Math.min(dt * (sensing ? 4 : 1.2), 1);
    u.uPointer.value.lerp(target, Math.min(dt * 6, 1));
    u.uMorph.value += (morphTarget - u.uMorph.value) * Math.min(dt * 5, 1);
    u.uFade.value += (fadeTarget - u.uFade.value) * Math.min(dt * 8, 1);

    // A slight turn toward the pointer gives the chamber depth.
    points.rotation.y += (parallaxX * 0.12 - points.rotation.y) * Math.min(dt * 2, 1);
    points.rotation.x += (-parallaxY * 0.06 - points.rotation.x) * Math.min(dt * 2, 1);

    renderer.render(scene, camera);
    adaptQuality(dt);
    reportStats(dt);

    // Nothing visible: stop until the reader scrolls back.
    if (u.uFade.value < 0.01 && fadeTarget === 0) {
      running = false;
      canvas.style.visibility = 'hidden';
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  /**
   * If frames are genuinely slow or uneven once the intro is over, lower the
   * resolution, then the particle count. A steady 30 fps (a capped display or
   * a throttled pane) is not treated as slow.
   */
  function adaptQuality(dt: number) {
    if (uniforms.uIntro.value < 1 || downgrades >= 2) return;
    frameTimes.push(dt);
    if (frameTimes.length < 90) return;
    const sorted = [...frameTimes].sort((a, b) => a - b);
    frameTimes.length = 0;
    const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
    const p90 = sorted[Math.floor(sorted.length * 0.9)] ?? 0;
    const slow = median > 0.04 || p90 > median * 1.6;
    if (!slow) {
      downgrades = 2; // fast and steady enough; stop measuring
      return;
    }
    downgrades++;
    if (dpr > 1) {
      dpr = Math.max(1, dpr * 0.7);
      resize();
    } else {
      geometry.setDrawRange(0, Math.floor(count * 0.55));
    }
  }

  let statTimer = 0;
  let smoothMs = 16;
  function reportStats(dt: number) {
    smoothMs += (dt * 1000 - smoothMs) * 0.1;
    statTimer += dt;
    if (!options.onStats || statTimer < 0.25) return;
    statTimer = 0;
    const u = uniforms;
    const drawn =
      geometry.drawRange.count === Number.POSITIVE_INFINITY ? count : geometry.drawRange.count;
    options.onStats({
      particles: Math.min(drawn, count),
      frameMs: smoothMs,
      probe: u.uProbe.value > 0.2 ? [u.uPointer.value.x, u.uPointer.value.y] : null,
      phase:
        u.uIntro.value < 1
          ? 'forming'
          : u.uMorph.value < 0.05
            ? 'organism'
            : u.uMorph.value < 0.95
              ? 'streaming'
              : 'data surface',
    });
  }

  function start() {
    if (running || document.hidden || options.reducedMotion) return;
    running = true;
    canvas.style.visibility = 'visible';
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  const onScroll = () => {
    readScroll();
    if (options.reducedMotion) {
      uniforms.uFade.value = fadeTarget;
      renderer.render(scene, camera);
    } else if (fadeTarget > 0) start();
  };
  const onResize = () => {
    resize();
    readScroll();
    if (options.reducedMotion) renderer.render(scene, camera);
  };
  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
      running = false;
    } else start();
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    destroy();
    options.onFail();
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onLost);

  if (options.reducedMotion) {
    // One still frame of the formed organism; it never moves.
    uniforms.uTime.value = 12;
    uniforms.uFade.value = fadeTarget;
    renderer.render(scene, camera);
  } else {
    start();
  }

  function destroy() {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibility);
    canvas.removeEventListener('webglcontextlost', onLost);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  }

  return { destroy };
}
