import { useEffect, useRef, useState } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LineBasicMaterial,
  LineLoop,
  MathUtils,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";
import { getQuality } from "../lib/quality";

const FOV = 35;
const CAM_Z = 6;
const IMAGE_URL = `${process.env.PUBLIC_URL}/hero-image.PNG`;
const SAMPLE_SIZE = 360;

const VERTEX = `
uniform float uTime;
uniform float uForm;
uniform vec2 uMouse;
uniform float uMouseForce;
uniform float uRadius;
uniform float uBurst;
uniform vec2 uBurstCenter;
uniform float uScan;
uniform float uSize;
uniform float uPixelRatio;
uniform vec2 uOffset;
uniform float uScale;
uniform float uSwarm;
attribute vec3 aTarget;
attribute vec4 aSeed;
attribute float aTone;
varying float vTone;
varying float vAlpha;

float ease(float t) {
  return t * t * (3.0 - 2.0 * t);
}

void main() {
  float t = uTime;
  float a = aSeed.x * 6.2831853;
  float b = aSeed.y * 6.2831853;
  float r = uSwarm * (0.45 + aSeed.z * 0.75);

  vec3 target = vec3(aTarget.xy * uScale + uOffset, aTarget.z * uScale);
  vec3 swarm = vec3(
    cos(t * (0.12 + aSeed.w * 0.2) + a) * r * 1.4,
    sin(t * (0.1 + aSeed.z * 0.2) + b) * r * 0.8,
    sin(t * (0.08 + aSeed.x * 0.16) + a + b) * r
  );
  swarm.xy += uOffset;

  float f = ease(clamp((uForm - aSeed.x * 0.45) / 0.55, 0.0, 1.0));
  vec3 p = mix(swarm, target, f);

  p += vec3(sin(t * 1.7 + a * 3.0), cos(t * 1.3 + b * 3.0), sin(t * 1.1 + a + b)) * 0.006 * uScale;

  vec2 d = p.xy - uMouse;
  float dist = length(d);
  float push = smoothstep(uRadius, 0.0, dist) * uMouseForce;
  vec2 dir = d / max(dist, 0.0001);
  p.xy += dir * push * (0.35 + aSeed.z) * uRadius * 0.9;
  p.z += push * (aSeed.w - 0.3) * uRadius * 1.6;

  vec2 bd = p.xy - uBurstCenter;
  float bl = length(bd);
  vec2 bdir = bd / max(bl, 0.0001);
  p.xy += bdir * uBurst * (0.4 + aSeed.y * 1.6) * uRadius * 2.5;
  p.z += uBurst * (aSeed.w - 0.5) * uRadius * 3.0;

  float scan = 1.0 - smoothstep(0.0, 0.09, abs(aTarget.y - uScan));
  float bands = 0.82 + 0.18 * sin(aTarget.y * 320.0 - uTime * 2.0);
  vTone = clamp(aTone * bands + scan * 0.9, 0.0, 1.4) * mix(0.55, 1.0, f);
  vAlpha = 0.55 + 0.45 * sin(t * 1.5 + aSeed.x * 40.0);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPixelRatio * (0.55 + aSeed.w * 0.9) * (6.0 / -mv.z) * (1.0 + scan * 0.6);
}
`;

const FRAGMENT = `
uniform vec3 uColorA;
uniform vec3 uColorB;
varying float vTone;
varying float vAlpha;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.05, d);
  vec3 col = mix(uColorA, uColorB, clamp(vTone, 0.0, 1.0)) * (0.65 + vTone * 0.7);
  gl_FragColor = vec4(col, soft * vAlpha * (0.35 + vTone * 0.65));
}
`;

const TIER = {
  high: { count: 22000, dpr: 2, size: 2.4 },
  mid: { count: 13000, dpr: 1.5, size: 2.6 },
  low: { count: 6500, dpr: 1, size: 3.0 },
};

function loadPortrait() {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = SAMPLE_SIZE;
      canvas.height = SAMPLE_SIZE;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
      resolve(ctx.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data);
    };
    img.onerror = reject;
    img.src = IMAGE_URL;
  });
}

function buildTargets(data, count) {
  const size = SAMPLE_SIZE;
  const pixels = [];
  let minX = size;
  let maxX = 0;
  let minY = size;
  let maxY = 0;

  const alphaAt = (x, y) =>
    x < 0 || y < 0 || x >= size || y >= size ? 0 : data[(y * size + x) * 4 + 3];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (alphaAt(x, y) < 140) continue;
      const i = (y * size + x) * 4;
      const luma = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
      const rim =
        alphaAt(x - 2, y) < 140 ||
        alphaAt(x + 2, y) < 140 ||
        alphaAt(x, y - 2) < 140 ||
        alphaAt(x, y + 2) < 140
          ? 1
          : 0;
      pixels.push(x, y, Math.min(1, 0.3 + Math.pow(luma, 0.6) * 0.5 + rim * 0.6));
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  const total = pixels.length / 3;
  const height = Math.max(1, maxY - minY);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  const targets = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  const tones = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const p = Math.floor(Math.random() * total) * 3;
    const tone = pixels[p + 2];
    targets[i * 3] = (pixels[p] + Math.random() - cx) / height;
    targets[i * 3 + 1] = -(pixels[p + 1] + Math.random() - cy) / height;
    targets[i * 3 + 2] = (tone - 0.5) * 0.05 + (Math.random() - 0.5) * 0.03;
    seeds[i * 4] = Math.random();
    seeds[i * 4 + 1] = Math.random();
    seeds[i * 4 + 2] = Math.random();
    seeds[i * 4 + 3] = Math.random();
    tones[i] = tone;
  }

  return { targets, seeds, tones, ratio: (maxX - minX) / height };
}

function createRing(radius, segments) {
  const positions = new Float32Array(segments * 3);
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  const material = new LineBasicMaterial({
    color: 0x00f5ff,
    transparent: true,
    opacity: 0.22,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  return new LineLoop(geometry, material);
}

export default function NanoField({ className = "" }) {
  const hostRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const quality = getQuality();
    const tier = TIER[quality.tier] || TIER.mid;
    const animated = !quality.reducedMotion;

    let renderer;
    try {
      renderer = new WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "default",
      });
    } catch (error) {
      setFailed(true);
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier.dpr));
    renderer.domElement.className = "nanofield-canvas";
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
    camera.position.z = CAM_Z;

    const rings = new Group();
    const ringA = createRing(1, 160);
    const ringB = createRing(1.18, 160);
    ringA.rotation.x = 1.15;
    ringB.rotation.set(0.5, 0.6, 0);
    rings.add(ringA, ringB);
    scene.add(rings);

    const uniforms = {
      uTime: { value: 0 },
      uForm: { value: 0 },
      uMouse: { value: new Vector2(99, 99) },
      uMouseForce: { value: 0 },
      uRadius: { value: 0.5 },
      uBurst: { value: 0 },
      uBurstCenter: { value: new Vector2() },
      uScan: { value: 0 },
      uSize: { value: tier.size },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uOffset: { value: new Vector2() },
      uScale: { value: 3 },
      uSwarm: { value: 2.5 },
      uColorA: { value: new Color(0x00afa5) },
      uColorB: { value: new Color(0x9bf8ff) },
    };

    const material = new ShaderMaterial({
      uniforms,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });

    let geometry = null;
    let points = null;
    let drawCount = tier.count;
    let raf = 0;
    let running = false;
    let visible = true;
    let disposed = false;
    let lastTime = 0;
    let elapsed = 0;
    let formTarget = 0;
    let frames = 0;
    let warmup = 0;
    let frameTime = 0;

    const mouse = new Vector2(99, 99);
    const mouseGoal = new Vector2(99, 99);
    let forceGoal = 0;
    let view = { visH: 1, visW: 1, wide: true };

    const layout = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      const visH = 2 * CAM_Z * Math.tan(MathUtils.degToRad(FOV / 2));
      const visW = visH * camera.aspect;
      const wide = camera.aspect >= 1.25;
      const scale = wide ? visH * 0.9 : visH * 0.44;
      const offX = wide ? visW * 0.22 : 0;
      const offY = wide ? -visH * 0.02 : visH * 0.25;

      view = { visH, visW, wide };
      uniforms.uScale.value = scale;
      uniforms.uOffset.value.set(offX, offY);
      uniforms.uSwarm.value = scale * 0.85;
      uniforms.uRadius.value = scale * 0.16;
      rings.position.set(offX, offY, -0.3);
      rings.scale.setScalar(scale * 0.4);
      if (!animated && points) renderer.render(scene, camera);
    };

    const toWorld = (event) => {
      const rect = host.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      return {
        x: (nx - 0.5) * view.visW,
        y: (0.5 - ny) * view.visH,
        inside: nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1,
      };
    };

    const onMove = (event) => {
      const p = toWorld(event);
      if (!p.inside) {
        forceGoal = 0;
        return;
      }
      mouseGoal.set(p.x, p.y);
      if (mouse.x > 50) mouse.copy(mouseGoal);
      forceGoal = 1;
    };

    const onLeave = () => {
      forceGoal = 0;
    };

    const onDown = (event) => {
      if (event.target.closest && event.target.closest("a, button")) return;
      const p = toWorld(event);
      if (!p.inside) return;
      uniforms.uBurstCenter.value.set(p.x, p.y);
      uniforms.uBurst.value = 1;
      mouseGoal.set(p.x, p.y);
      mouse.copy(mouseGoal);
      forceGoal = 1;
    };

    const onUp = (event) => {
      if (event.pointerType === "touch") forceGoal = 0;
    };

    const frame = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      if (formTarget > uniforms.uForm.value) {
        uniforms.uForm.value = Math.min(1, uniforms.uForm.value + dt / 3.4);
      }

      mouse.lerp(mouseGoal, 1 - Math.exp(-dt * 12));
      uniforms.uMouse.value.copy(mouse);
      uniforms.uMouseForce.value += (forceGoal - uniforms.uMouseForce.value) * (1 - Math.exp(-dt * 8));
      uniforms.uBurst.value *= Math.exp(-dt * 2.2);
      if (uniforms.uBurst.value < 0.002) uniforms.uBurst.value = 0;

      uniforms.uTime.value = elapsed;
      uniforms.uScan.value = ((elapsed * 0.16) % 1.3) - 0.65;

      ringA.rotation.z += dt * 0.15;
      ringB.rotation.z -= dt * 0.1;

      renderer.render(scene, camera);

      warmup += 1;
      if (warmup < 150) return;
      frames += 1;
      frameTime += dt;
      if (frames >= 60) {
        const avg = frameTime / frames;
        if (avg > 0.034 && drawCount > 4000 && geometry) {
          drawCount = Math.max(4000, Math.floor(drawCount * 0.7));
          geometry.setDrawRange(0, drawCount);
        }
        frames = 0;
        frameTime = 0;
      }
    };

    const start = () => {
      if (running || !animated || !points || disposed) return;
      running = true;
      lastTime = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !document.hidden) start();
        else stop();
      },
      { threshold: 0 }
    );

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };

    const onContextLost = (event) => {
      event.preventDefault();
      stop();
    };

    const resizeObserver = new ResizeObserver(layout);

    layout();
    resizeObserver.observe(host);
    observer.observe(host);
    document.addEventListener("visibilitychange", onVisibility);
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    if (animated) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }

    loadPortrait()
      .then((data) => {
        if (disposed) return;
        const built = buildTargets(data, tier.count);
        geometry = new BufferGeometry();
        geometry.setAttribute("position", new BufferAttribute(new Float32Array(tier.count * 3), 3));
        geometry.setAttribute("aTarget", new BufferAttribute(built.targets, 3));
        geometry.setAttribute("aSeed", new BufferAttribute(built.seeds, 4));
        geometry.setAttribute("aTone", new BufferAttribute(built.tones, 1));
        points = new Points(geometry, material);
        points.frustumCulled = false;
        scene.add(points);
        formTarget = 1;
        if (animated) {
          start();
        } else {
          uniforms.uForm.value = 1;
          renderer.render(scene, camera);
        }
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });

    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      if (geometry) geometry.dispose();
      material.dispose();
      ringA.geometry.dispose();
      ringA.material.dispose();
      ringB.geometry.dispose();
      ringB.material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div ref={hostRef} className={`nanofield ${className}`} aria-hidden="true">
      {failed && <img className="nanofield-fallback" src={IMAGE_URL} alt="" />}
    </div>
  );
}