import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  LineBasicMaterial,
  LineLoop,
  MathUtils,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { getQuality } from "../lib/quality";

const FOV = 50;
const CAM_Z = 9;
const TILT = 0.95;

const TIER = {
  high: { count: 9000, dpr: 2, size: 3 },
  mid: { count: 5500, dpr: 1.5, size: 3.2 },
  low: { count: 2200, dpr: 1, size: 3.6 },
};

const VERTEX = `
uniform float uTime;
uniform float uTransmit;
uniform float uBurst;
uniform float uPixelRatio;
uniform float uSize;
uniform float uScale;
uniform vec3 uCenter;
uniform vec2 uMouse;
uniform float uMouseOn;
attribute vec4 aSeed;
varying float vA;
varying vec3 vCol;

void main() {
  float t = uTime;
  float a = aSeed.x * 6.2831853 + t * (0.08 + aSeed.w * 0.22) * (1.0 + uTransmit * 2.0);
  float r = 1.2 + aSeed.y * aSeed.y * 6.5;
  r *= 1.0 - uTransmit * 0.55;
  r += uBurst * (2.0 + aSeed.z * 5.0);
  float y = (aSeed.z - 0.5) * (0.6 + r * 0.25) + sin(a * 3.0 + t) * 0.15;
  vec3 p = vec3(cos(a) * r, y, sin(a) * r) * uScale;
  float c = cos(0.95);
  float s = sin(0.95);
  p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c) + uCenter;

  vec2 d = p.xy - uMouse;
  float dist = length(d);
  float push = smoothstep(1.8, 0.0, dist) * uMouseOn;
  p.xy += normalize(d + vec2(0.0001)) * push * 0.9;
  p.z += push * (aSeed.w - 0.4) * 1.2;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPixelRatio * (0.6 + aSeed.w * 1.1) * (1.0 + uTransmit * 0.6) * (7.0 / -mv.z);

  float core = 1.0 - smoothstep(0.0, 3.0, r);
  vA = (0.22 + 0.6 * core + 0.2 * sin(t * 2.0 + aSeed.x * 40.0)) * (1.5 + uTransmit * 0.9 + uBurst * 0.9);
  vCol = mix(vec3(0.0, 0.69, 0.65), vec3(0.61, 0.97, 1.0), core);
}
`;

const FRAGMENT = `
varying float vA;
varying vec3 vCol;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vCol, smoothstep(0.5, 0.0, d) * vA);
}
`;

function createRing(radius) {
  const segments = 128;
  const array = new Float32Array(segments * 3);
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    array[i * 3] = Math.cos(angle) * radius;
    array[i * 3 + 1] = Math.sin(angle) * radius;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(array, 3));
  const material = new LineBasicMaterial({
    color: 0x00f5ff,
    transparent: true,
    opacity: 0.22,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  return new LineLoop(geometry, material);
}

export default function QuantumField({ signalRef }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const quality = getQuality();
    const tier = TIER[quality.tier] || TIER.mid;
    const animated = !quality.reducedMotion;

    let renderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "default" });
    } catch (error) {
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier.dpr));
    renderer.domElement.className = "finale-canvas";
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
    camera.position.z = CAM_Z;

    const seeds = new Float32Array(tier.count * 4);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(tier.count * 3), 3));
    geometry.setAttribute("aSeed", new BufferAttribute(seeds, 4));

    const uniforms = {
      uTime: { value: 0 },
      uTransmit: { value: 0 },
      uBurst: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uSize: { value: tier.size },
      uScale: { value: 1 },
      uCenter: { value: new Vector3() },
      uMouse: { value: new Vector2(99, 99) },
      uMouseOn: { value: 0 },
    };
    const material = new ShaderMaterial({
      uniforms,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const points = new Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);

    const gate = new Group();
    const ringA = createRing(2.1);
    const ringB = createRing(3.3);
    gate.add(ringA, ringB);
    gate.rotation.x = Math.PI / 2 + TILT;
    scene.add(gate);

    const mouse = new Vector2(99, 99);
    const mouseGoal = new Vector2(99, 99);
    let mouseOn = 0;
    let mouseGoalOn = 0;
    let view = { visW: 1, visH: 1 };
    let transmit = 0;
    let lastStatus = "idle";
    let time = 0;
    let lastTime = 0;
    let raf = 0;
    let running = false;
    let visible = false;

    const layout = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const visH = 2 * CAM_Z * Math.tan(MathUtils.degToRad(FOV / 2));
      const visW = visH * camera.aspect;
      view = { visW, visH };
      const wide = camera.aspect >= 1.2;
      const scale = wide ? 1 : 0.55;
      const center = wide ? new Vector3(visW * 0.2, 0.1, -1) : new Vector3(0, visH * 0.28, -1);
      uniforms.uScale.value = scale;
      uniforms.uCenter.value.copy(center);
      gate.position.copy(center);
      gate.scale.setScalar(scale);
      if (!animated) renderer.render(scene, camera);
    };

    const onMove = (event) => {
      const nx = event.clientX / window.innerWidth;
      const ny = event.clientY / window.innerHeight;
      mouseGoal.set((nx - 0.5) * view.visW, (0.5 - ny) * view.visH);
      if (mouse.x > 50) mouse.copy(mouseGoal);
      mouseGoalOn = 1;
    };

    const onLeave = () => {
      mouseGoalOn = 0;
    };

    const frame = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      time += dt;

      const status = signalRef.current.status;
      if (status !== lastStatus) {
        if (status === "sent") uniforms.uBurst.value = 1;
        if (status === "error") uniforms.uBurst.value = 0.35;
        lastStatus = status;
      }
      const goal = status === "sending" ? 1 : 0;
      transmit += (goal - transmit) * (1 - Math.exp(-dt * 3));
      uniforms.uTransmit.value = transmit;
      uniforms.uBurst.value *= Math.exp(-dt * 1.6);

      mouse.lerp(mouseGoal, 1 - Math.exp(-dt * 10));
      mouseOn += (mouseGoalOn - mouseOn) * (1 - Math.exp(-dt * 6));
      uniforms.uMouse.value.copy(mouse);
      uniforms.uMouseOn.value = mouseOn;

      uniforms.uTime.value = time;
      ringA.rotation.z += dt * (0.15 + transmit * 1.2);
      ringB.rotation.z -= dt * (0.1 + transmit * 0.8);
      const pulse = 1 + transmit * 0.08 + uniforms.uBurst.value * 0.25;
      gate.scale.setScalar(uniforms.uScale.value * pulse);

      renderer.render(scene, camera);
    };

    const start = () => {
      if (running || !animated) return;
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

    const resizeObserver = new ResizeObserver(layout);
    layout();
    resizeObserver.observe(host);
    observer.observe(host);
    document.addEventListener("visibilitychange", onVisibility);
    if (animated) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerleave", onLeave);
    }

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointermove", onMove);
      geometry.dispose();
      material.dispose();
      ringA.geometry.dispose();
      ringA.material.dispose();
      ringB.geometry.dispose();
      ringB.material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [signalRef]);

  return <div ref={hostRef} className="finale-scene" aria-hidden="true" />;
}