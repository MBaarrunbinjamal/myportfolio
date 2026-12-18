import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  FogExp2,
  Group,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { getQuality } from "../lib/quality";
import { getSprite } from "../lib/sprite";

const SPACING = 15;
const TUNNEL_R = 6.4;
const FRAME_W = 5.4;
const FRAME_H = FRAME_W / 2.157;
const CAM_BACK = 9;
const RING_GAP = 1.6;

const TIER = {
  high: { sides: 26, photons: 3200, dpr: 2 },
  mid: { sides: 20, photons: 2200, dpr: 1.5 },
  low: { sides: 14, photons: 1100, dpr: 1 },
};

const sway = (z) => [Math.sin(z * 0.045) * 2.2, Math.cos(z * 0.037) * 1.4];

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const SWAY_GLSL = `
vec2 sway(float z) {
  return vec2(sin(z * 0.045) * 2.2, cos(z * 0.037) * 1.4);
}
`;

const NODE_VERTEX = `
uniform float uTime;
uniform float uPixelRatio;
attribute float aSeed;
varying float vA;

void main() {
  float tw = pow(0.5 + 0.5 * sin(uTime * (0.8 + aSeed * 2.6) + aSeed * 60.0), 8.0);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (2.0 + tw * 7.0) * uPixelRatio * (10.0 / max(-mv.z, 0.1));
  vA = (0.25 + 0.75 * tw) * clamp(1.0 - (-mv.z) / 70.0, 0.0, 1.0) * step(0.0, -mv.z);
}
`;

const SOFT_FRAGMENT = `
uniform vec3 uColor;
varying float vA;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vA);
}
`;

const PHOTON_VERTEX = `
uniform float uTime;
uniform float uZMin;
uniform float uLen;
uniform float uPixelRatio;
attribute vec4 aSeed;
varying float vA;
${SWAY_GLSL}

void main() {
  float speed = 3.0 + aSeed.w * 9.0;
  float z = uZMin + mod(aSeed.x * uLen + uTime * speed, uLen);
  float ang = aSeed.z * 6.2831853 + z * 0.11 * (aSeed.w > 0.5 ? 1.0 : -1.0);
  float rad = 0.8 + aSeed.y * 5.0;
  vec2 c = sway(z);
  vec3 p = vec3(c.x + cos(ang) * rad, c.y + sin(ang) * rad * 0.8, z);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (1.2 + aSeed.w * 2.2) * uPixelRatio * (14.0 / max(-mv.z, 0.1));
  vA = clamp(1.0 - (-mv.z) / 60.0, 0.0, 1.0) * smoothstep(0.0, 4.0, -mv.z) * (0.4 + aSeed.y * 0.6);
}
`;

const FRAME_VERTEX = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAME_FRAGMENT = `
uniform sampler2D uTex;
uniform float uTime;
uniform float uHover;
uniform float uFade;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  float glitch = step(0.995, fract(sin(floor(uTime * 8.0) * 91.7) * 43758.5453)) * 0.02 * sin(uv.y * 40.0);
  vec3 tex = texture2D(uTex, uv + vec2(glitch, 0.0)).rgb;
  float luma = dot(tex, vec3(0.299, 0.587, 0.114));
  vec3 holo = mix(tex, vec3(0.0, 0.96, 1.0) * luma * 1.4, 0.3);
  float scan = 0.9 + 0.1 * sin(uv.y * 420.0 - uTime * 3.0);
  float beam = smoothstep(0.03, 0.0, abs(fract(uTime * 0.22) - uv.y));
  holo = holo * scan + vec3(0.0, 0.9, 1.0) * beam * 0.45;
  float edge = smoothstep(0.0, 0.03, uv.x) * smoothstep(1.0, 0.97, uv.x) * smoothstep(0.0, 0.05, uv.y) * smoothstep(1.0, 0.95, uv.y);
  holo *= 0.78 + uHover * 0.45;
  gl_FragColor = vec4(holo, edge * uFade);
}
`;

function drawPlaceholder(item) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 475;
  const ctx = canvas.getContext("2d");
  const rand = seeded(hashString(item.slug || "next"));
  ctx.fillStyle = "#04121a";
  ctx.fillRect(0, 0, 1024, 475);
  ctx.strokeStyle = "rgba(0,245,255,0.07)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 475);
    ctx.stroke();
  }
  for (let y = 0; y <= 475; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }
  const nodes = Array.from({ length: 30 }, () => [480 + rand() * 520, 24 + rand() * 430]);
  ctx.strokeStyle = "rgba(0,245,255,0.28)";
  nodes.forEach((a, i) => {
    nodes.forEach((b, j) => {
      if (j <= i) return;
      const dx = a[0] - b[0];
      const dy = a[1] - b[1];
      if (dx * dx + dy * dy < 130 * 130) {
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
    });
  });
  nodes.forEach((n) => {
    ctx.fillStyle = "rgba(155,248,255,0.9)";
    ctx.beginPath();
    ctx.arc(n[0], n[1], 3 + rand() * 3, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = "#e9fcfe";
  ctx.font = "700 62px Orbitron, 'Segoe UI', sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText(item.name.toUpperCase(), 48, 210);
  ctx.fillStyle = "rgba(0,245,255,0.9)";
  ctx.font = "400 22px 'Space Mono', monospace";
  ctx.fillText(item.slug ? item.stack.slice(0, 4).join("  /  ") : "IN DEVELOPMENT", 48, 275);
  ctx.fillStyle = "rgba(155,248,255,0.55)";
  ctx.font = "400 18px 'Space Mono', monospace";
  ctx.fillText(item.slug ? "PREVIEW PENDING" : "NEXT SPECIMEN", 48, 320);
  return new CanvasTexture(canvas);
}

function buildTunnel(frameCount, tier, renderer) {
  const group = new Group();
  const zFront = 26;
  const zBack = -(frameCount - 1) * SPACING - 40;
  const rings = Math.floor((zFront - zBack) / RING_GAP);
  const K = tier.sides;
  const rand = seeded(7);
  const positions = new Float32Array(rings * K * 3);
  const seeds = new Float32Array(rings * K);

  for (let r = 0; r < rings; r++) {
    const z = zFront - r * RING_GAP;
    const [cx, cy] = sway(z);
    for (let k = 0; k < K; k++) {
      const ang = (k / K) * Math.PI * 2 + r * 0.07;
      const rad = TUNNEL_R * (0.85 + rand() * 0.3);
      const i = r * K + k;
      positions[i * 3] = cx + Math.cos(ang) * rad;
      positions[i * 3 + 1] = cy + Math.sin(ang) * rad * 0.8;
      positions[i * 3 + 2] = z;
      seeds[i] = rand();
    }
  }

  const segs = [];
  const pushEdge = (a, b) => {
    segs.push(
      positions[a * 3], positions[a * 3 + 1], positions[a * 3 + 2],
      positions[b * 3], positions[b * 3 + 1], positions[b * 3 + 2]
    );
  };
  for (let r = 0; r < rings; r++) {
    for (let k = 0; k < K; k++) {
      const a = r * K + k;
      pushEdge(a, r * K + ((k + 1) % K));
      if (r + 1 < rings) {
        if (rand() < 0.6) pushEdge(a, (r + 1) * K + k);
        if (rand() < 0.25) pushEdge(a, (r + 1) * K + ((k + 1) % K));
      }
    }
  }
  const lineGeometry = new BufferGeometry();
  lineGeometry.setAttribute("position", new BufferAttribute(new Float32Array(segs), 3));
  group.add(
    new LineSegments(
      lineGeometry,
      new LineBasicMaterial({
        color: 0x00afa5,
        transparent: true,
        opacity: 0.42,
        blending: AdditiveBlending,
        depthWrite: false,
      })
    )
  );

  const nodeGeometry = new BufferGeometry();
  nodeGeometry.setAttribute("position", new BufferAttribute(positions, 3));
  nodeGeometry.setAttribute("aSeed", new BufferAttribute(seeds, 1));
  const nodeMaterial = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uColor: { value: new Vector3(0.45, 0.98, 1) },
    },
    vertexShader: NODE_VERTEX,
    fragmentShader: SOFT_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const nodes = new Points(nodeGeometry, nodeMaterial);
  nodes.frustumCulled = false;
  group.add(nodes);

  const photonSeeds = new Float32Array(tier.photons * 4);
  for (let i = 0; i < photonSeeds.length; i++) photonSeeds[i] = rand();
  const photonGeometry = new BufferGeometry();
  photonGeometry.setAttribute("position", new BufferAttribute(new Float32Array(tier.photons * 3), 3));
  photonGeometry.setAttribute("aSeed", new BufferAttribute(photonSeeds, 4));
  const photonMaterial = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uZMin: { value: zBack },
      uLen: { value: zFront - zBack },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uColor: { value: new Vector3(0.61, 0.97, 1) },
    },
    vertexShader: PHOTON_VERTEX,
    fragmentShader: SOFT_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const photons = new Points(photonGeometry, photonMaterial);
  photons.frustumCulled = false;
  group.add(photons);

  return { group, nodeMaterial, photonMaterial };
}

function borderLines(w, h) {
  const p = [-w / 2, -h / 2, 0, w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, h / 2, 0];
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
  return geometry;
}

function cornerLines(w, h, s) {
  const x = w / 2;
  const y = h / 2;
  const p = [];
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
    p.push(sx * x, sy * y, 0, sx * (x - s), sy * y, 0);
    p.push(sx * x, sy * y, 0, sx * x, sy * (y - s), 0);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
  return geometry;
}

export default function VaultScene({ items, stateRef, onOpen, onFail }) {
  const hostRef = useRef(null);
  const openRef = useRef(onOpen);

  useEffect(() => {
    openRef.current = onOpen;
  }, [onOpen]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const tier = TIER[getQuality().tier] || TIER.mid;

    let renderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "default" });
    } catch (error) {
      onFail();
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier.dpr));
    renderer.domElement.className = "vault-canvas";
    host.appendChild(renderer.domElement);

    const count = items.length;
    const scene = new Scene();
    scene.fog = new FogExp2(0x02060b, 0.028);
    const camera = new PerspectiveCamera(58, 1, 0.1, 160);

    const tunnel = buildTunnel(count, tier, renderer);
    scene.add(tunnel.group);

    const loader = new TextureLoader();
    const sprite = getSprite();
    const hitMeshes = [];
    const frames = items.map((item, i) => {
      const side = i % 2 === 0 ? 1 : -1;
      const z = -i * SPACING;
      const [cx, cy] = sway(z);
      const group = new Group();
      group.position.set(cx + side * 2.9, cy + 0.3, z);
      group.rotation.y = -side * 0.4;

      const placeholder = drawPlaceholder(item);
      const material = new ShaderMaterial({
        uniforms: {
          uTex: { value: placeholder },
          uTime: { value: 0 },
          uHover: { value: 0 },
          uFade: { value: 0 },
        },
        vertexShader: FRAME_VERTEX,
        fragmentShader: FRAME_FRAGMENT,
        transparent: true,
        depthWrite: false,
      });
      const mesh = new Mesh(new PlaneGeometry(FRAME_W, FRAME_H), material);
      mesh.userData.index = i;
      group.add(mesh);
      hitMeshes.push(mesh);

      const glow = new Mesh(
        new PlaneGeometry(FRAME_W * 1.35, FRAME_H * 1.9),
        new MeshBasicMaterial({
          map: sprite,
          color: 0x00f5ff,
          transparent: true,
          opacity: 0.1,
          blending: AdditiveBlending,
          depthWrite: false,
          fog: false,
        })
      );
      glow.position.z = -0.05;
      group.add(glow);

      const borderMaterial = new LineBasicMaterial({
        color: 0x9bf8ff,
        transparent: true,
        opacity: 0.5,
        blending: AdditiveBlending,
        depthWrite: false,
      });
      group.add(new LineLoop(borderLines(FRAME_W + 0.16, FRAME_H + 0.16), borderMaterial));
      group.add(new LineSegments(cornerLines(FRAME_W + 0.5, FRAME_H + 0.5, 0.45), borderMaterial));

      const rand = seeded(hashString(item.slug || "next") + 3);
      const dendrites = [];
      for (let d = 0; d < 4; d++) {
        const y0 = (rand() - 0.5) * FRAME_H;
        dendrites.push(
          side * FRAME_W / 2, y0, 0,
          side * (FRAME_W / 2 + 1.2), y0 + (rand() - 0.5) * 1.6, -0.6,
          side * (FRAME_W / 2 + 1.2), y0 + (rand() - 0.5) * 1.6, -0.6,
          side * (FRAME_W / 2 + 2.6), y0 + (rand() - 0.5) * 3, -1.6
        );
      }
      const dendriteGeometry = new BufferGeometry();
      dendriteGeometry.setAttribute("position", new BufferAttribute(new Float32Array(dendrites), 3));
      group.add(new LineSegments(dendriteGeometry, borderMaterial));

      scene.add(group);

      if (item.images && item.images.length) {
        loader.load(`${process.env.PUBLIC_URL}/${item.images[0]}`, (texture) => {
          texture.anisotropy = 4;
          material.uniforms.uTex.value = texture;
        });
      }

      return { group, material, borderMaterial, glow, z, side, hover: 0, openable: Boolean(item.slug) };
    });

    const raycaster = new Raycaster();
    const pointer = new Vector2(0, 0);
    const parallax = new Vector2(0, 0);
    let pointerInside = false;
    let hoverIndex = -1;
    const camPos = new Vector3();
    const target = new Vector3();
    const frameCenter = new Vector3();
    let width = 1;
    let height = 1;
    let smooth = stateRef.current.progress;
    let time = 0;
    let lastTime = 0;
    let raf = 0;
    let running = false;
    let visible = false;

    const zStart = CAM_BACK;
    const zEnd = -(count - 1) * SPACING + CAM_BACK;

    const layout = () => {
      width = host.clientWidth || 1;
      height = host.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = camera.aspect < 0.9 ? 74 : 58;
      camera.updateProjectionMatrix();
    };

    const setPointer = (event) => {
      const rect = host.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onMove = (event) => {
      pointerInside = true;
      setPointer(event);
    };

    const onLeave = () => {
      pointerInside = false;
      hoverIndex = -1;
    };

    const onUp = (event) => {
      setPointer(event);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      for (let h = 0; h < hits.length; h++) {
        const index = hits[h].object.userData.index;
        const frame = frames[index];
        if (frame.openable && frame.material.uniforms.uFade.value > 0.4) {
          openRef.current(items[index]);
          return;
        }
      }
    };

    const frameFn = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(frameFn);
      if (stateRef.current.paused) {
        lastTime = now;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      time += dt;

      smooth += (stateRef.current.progress - smooth) * (1 - Math.exp(-dt * 4));
      const camZ = zStart + (zEnd - zStart) * smooth;
      const [cx, cy] = sway(camZ);
      const [ax, ay] = sway(camZ - 9);

      parallax.x += ((pointerInside ? pointer.x : 0) - parallax.x) * (1 - Math.exp(-dt * 3));
      parallax.y += ((pointerInside ? pointer.y : 0) - parallax.y) * (1 - Math.exp(-dt * 3));

      const narrow = camera.aspect < 0.9;
      frames.forEach((frame) => {
        const [fx, fy] = sway(frame.z);
        frame.group.position.set(fx + frame.side * (narrow ? 0.9 : 2.9), fy + (narrow ? 1.5 : 0.3), frame.z);
        frame.group.rotation.y = -frame.side * (narrow ? 0.15 : 0.4);
      });

      camPos.set(cx + parallax.x * 0.5, cy + parallax.y * 0.3, camZ);
      target.set(ax, ay, camZ - 9);

      let ahead = -1;
      for (let i = 0; i < count; i++) {
        if (frames[i].z < camZ - 0.5) {
          ahead = i;
          break;
        }
      }
      if (ahead >= 0) {
        const f = frames[ahead];
        const dz = camZ - f.z;
        const w = MathUtils.clamp(1 - (dz - 6) / 14, 0, 1) * 0.85;
        frameCenter.copy(f.group.position);
        target.lerp(frameCenter, w);
      }

      camera.position.copy(camPos);
      camera.lookAt(target);

      raycaster.setFromCamera(pointer, camera);
      hoverIndex = -1;
      if (pointerInside) {
        const hits = raycaster.intersectObjects(hitMeshes, false);
        for (let h = 0; h < hits.length; h++) {
          const index = hits[h].object.userData.index;
          if (frames[index].openable && frames[index].material.uniforms.uFade.value > 0.4) {
            hoverIndex = index;
            break;
          }
        }
      }
      host.style.cursor = hoverIndex >= 0 ? "pointer" : "default";

      tunnel.nodeMaterial.uniforms.uTime.value = time;
      tunnel.photonMaterial.uniforms.uTime.value = time;

      const activeIndex = Math.round(smooth * (count - 1));
      frames.forEach((frame, i) => {
        const dz = camZ - frame.z;
        const show = dz > -6 && dz < 58;
        frame.group.visible = show;
        if (!show) return;
        const fade = MathUtils.clamp((58 - dz) / 26, 0, 1) * MathUtils.clamp((dz + 6) / 8, 0, 1);
        frame.hover += ((i === hoverIndex ? 1 : 0) - frame.hover) * (1 - Math.exp(-dt * 8));
        const u = frame.material.uniforms;
        u.uTime.value = time;
        u.uFade.value = fade;
        u.uHover.value = frame.hover;
        frame.borderMaterial.opacity = (0.3 + (i === activeIndex ? 0.35 : 0) + frame.hover * 0.35) * fade;
        frame.glow.material.opacity = (0.06 + frame.hover * 0.1 + (i === activeIndex ? 0.05 : 0)) * fade;
      });

      renderer.render(scene, camera);
    };

    const start = () => {
      if (running) return;
      running = true;
      lastTime = performance.now();
      raf = requestAnimationFrame(frameFn);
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
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerup", onUp);

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerup", onUp);
      frames.forEach((frame) => {
        const tex = frame.material.uniforms.uTex.value;
        if (tex) tex.dispose();
      });
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) object.material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [items, stateRef, onFail]);

  return <div ref={hostRef} className="vault-scene" aria-hidden="true" />;
}