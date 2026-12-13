import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  EdgesGeometry,
  FogExp2,
  Group,
  Line,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  MathUtils,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  TorusKnotGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { getQuality } from "../lib/quality";

const CYAN = 0x00f5ff;
const TEAL = 0x00afa5;
const ICE = 0x9bf8ff;
const LAG = 0.11;

const TIER = {
  high: { tunnel: 4200, dpr: 2 },
  mid: { tunnel: 2800, dpr: 1.5 },
  low: { tunnel: 1400, dpr: 1 },
};

let spriteTexture = null;

function getSprite() {
  if (spriteTexture) return spriteTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.35, "rgba(255,255,255,0.85)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  spriteTexture = new CanvasTexture(canvas);
  return spriteTexture;
}

function lineMaterial(color, opacity) {
  return new LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: AdditiveBlending,
    depthWrite: false,
  });
}

function pointMaterial(color, size, opacity) {
  return new PointsMaterial({
    color,
    size,
    map: getSprite(),
    transparent: true,
    opacity,
    blending: AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
}

function toPoints(array, material) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(array, 3));
  return new Points(geometry, material);
}

function toSegments(array, material) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(array, 3));
  return new LineSegments(geometry, material);
}

function circle(radius, material, segments = 96) {
  const array = new Float32Array(segments * 3);
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    array[i * 3] = Math.cos(angle) * radius;
    array[i * 3 + 1] = Math.sin(angle) * radius;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(array, 3));
  return new LineLoop(geometry, material);
}

function buildSeed() {
  const group = new Group();
  const count = 360;
  const array = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const r = 0.3 + Math.random() * 0.12;
    array[i * 3] = s * Math.cos(a) * r;
    array[i * 3 + 1] = u * r;
    array[i * 3 + 2] = s * Math.sin(a) * r;
  }
  const dust = toPoints(array, pointMaterial(ICE, 0.035, 0.9));
  const core = toPoints(new Float32Array([0, 0, 0]), pointMaterial(CYAN, 0.22, 1));
  const ring = circle(0.75, lineMaterial(CYAN, 0.5));
  ring.rotation.x = 1.2;
  group.add(dust, core, ring);
  return {
    group,
    mats: [dust.material, core.material, ring.material],
    update: (t) => {
      group.rotation.y = t * 0.4;
      ring.rotation.z = t * 0.3;
    },
  };
}

function buildBlocks() {
  const group = new Group();
  const edges = new EdgesGeometry(new BoxGeometry(0.3, 0.3, 0.3)).attributes.position.array;
  const positions = [];
  const centers = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        for (let i = 0; i < edges.length; i += 3) {
          positions.push(edges[i] + x * 0.46, edges[i + 1] + y * 0.46, edges[i + 2] + z * 0.46);
        }
        centers.push(x * 0.46, y * 0.46, z * 0.46);
      }
    }
  }
  const lines = toSegments(new Float32Array(positions), lineMaterial(CYAN, 0.55));
  const dots = toPoints(new Float32Array(centers), pointMaterial(ICE, 0.05, 0.9));
  group.add(lines, dots);
  return {
    group,
    mats: [lines.material, dots.material],
    update: (t) => {
      group.rotation.y = t * 0.3;
      group.rotation.x = Math.sin(t * 0.4) * 0.3;
    },
  };
}

function buildRings() {
  const group = new Group();
  const a = circle(0.95, lineMaterial(CYAN, 0.6));
  const b = circle(0.8, lineMaterial(TEAL, 0.7));
  const c = circle(0.65, lineMaterial(ICE, 0.5));
  b.rotation.x = Math.PI / 2;
  c.rotation.y = Math.PI / 2;
  const glyph = toSegments(
    new Float32Array([
      -0.1, 0.22, 0, -0.3, 0, 0, -0.3, 0, 0, -0.1, -0.22, 0, 0.1, 0.22, 0, 0.3, 0, 0, 0.3, 0, 0, 0.1,
      -0.22, 0, 0.06, 0.26, 0, -0.06, -0.26, 0,
    ]),
    lineMaterial(ICE, 0.95)
  );
  group.add(a, b, c, glyph);
  return {
    group,
    mats: [a.material, b.material, c.material, glyph.material],
    update: (t) => {
      a.rotation.x = t * 0.5;
      b.rotation.y = t * 0.45;
      c.rotation.set(0, Math.PI / 2, t * 0.4);
    },
  };
}

function buildNetwork() {
  const group = new Group();
  const layers = [4, 5, 3];
  const xs = [-0.95, 0, 0.95];
  const nodes = [];
  layers.forEach((count, layer) => {
    for (let i = 0; i < count; i++) {
      nodes.push({
        layer,
        p: [xs[layer], (i - (count - 1) / 2) * 0.38, (Math.random() - 0.5) * 0.4],
      });
    }
  });
  const nodeArray = new Float32Array(nodes.length * 3);
  nodes.forEach((n, i) => nodeArray.set(n.p, i * 3));
  const edges = [];
  nodes.forEach((a) => {
    nodes.forEach((b) => {
      if (b.layer === a.layer + 1) edges.push([a.p, b.p]);
    });
  });
  const edgeArray = new Float32Array(edges.length * 6);
  edges.forEach((e, i) => {
    edgeArray.set(e[0], i * 6);
    edgeArray.set(e[1], i * 6 + 3);
  });
  const lines = toSegments(edgeArray, lineMaterial(TEAL, 0.4));
  const dots = toPoints(nodeArray, pointMaterial(CYAN, 0.13, 1));
  const signalCount = 16;
  const signalArray = new Float32Array(signalCount * 3);
  const signals = toPoints(signalArray, pointMaterial(ICE, 0.09, 1));
  const runners = Array.from({ length: signalCount }, () => ({
    edge: Math.floor(Math.random() * edges.length),
    offset: Math.random(),
    speed: 0.3 + Math.random() * 0.5,
  }));
  group.add(lines, dots, signals);
  return {
    group,
    mats: [lines.material, dots.material, signals.material],
    update: (t) => {
      runners.forEach((r, i) => {
        const k = (t * r.speed + r.offset) % 1;
        const e = edges[r.edge];
        signalArray[i * 3] = e[0][0] + (e[1][0] - e[0][0]) * k;
        signalArray[i * 3 + 1] = e[0][1] + (e[1][1] - e[0][1]) * k;
        signalArray[i * 3 + 2] = e[0][2] + (e[1][2] - e[0][2]) * k;
      });
      signals.geometry.attributes.position.needsUpdate = true;
      group.rotation.y = Math.sin(t * 0.3) * 0.4;
    },
  };
}

function buildSwarm() {
  const group = new Group();
  const knot = new TorusKnotGeometry(0.75, 0.2, 180, 10, 2, 3);
  const cloudArray = knot.attributes.position.array.slice();
  knot.dispose();
  const cloud = toPoints(cloudArray, pointMaterial(CYAN, 0.03, 0.85));
  const core = toPoints(new Float32Array([0, 0, 0]), pointMaterial(ICE, 0.2, 1));
  const agentCount = 5;
  const agentArray = new Float32Array(agentCount * 3);
  const agents = toPoints(agentArray, pointMaterial(ICE, 0.14, 1));
  const linkArray = new Float32Array(agentCount * 6);
  const links = toSegments(linkArray, lineMaterial(CYAN, 0.55));
  group.add(cloud, core, agents, links);
  return {
    group,
    mats: [cloud.material, core.material, agents.material, links.material],
    update: (t) => {
      for (let i = 0; i < agentCount; i++) {
        const a = t * (0.5 + i * 0.12) + i * 1.26;
        const x = Math.cos(a) * 1.15;
        const y = Math.sin(a * 1.3) * 0.7;
        const z = Math.sin(a) * 1.0;
        agentArray[i * 3] = x;
        agentArray[i * 3 + 1] = y;
        agentArray[i * 3 + 2] = z;
        linkArray[i * 6 + 3] = x;
        linkArray[i * 6 + 4] = y;
        linkArray[i * 6 + 5] = z;
      }
      agents.geometry.attributes.position.needsUpdate = true;
      links.geometry.attributes.position.needsUpdate = true;
      group.rotation.y = t * 0.25;
      group.rotation.x = Math.sin(t * 0.3) * 0.3;
    },
  };
}

function buildPortal() {
  const group = new Group();
  const rings = [];
  const mats = [];
  for (let i = 0; i < 8; i++) {
    const ring = circle(0.4 + i * 0.2, lineMaterial(i % 2 ? ICE : CYAN, 0.6 - i * 0.05));
    ring.position.z = 0.6 - i * 0.3;
    group.add(ring);
    rings.push(ring);
    mats.push(ring.material);
  }
  const core = toPoints(new Float32Array([0, 0, 0.7]), pointMaterial(ICE, 0.26, 1));
  const haloCount = 220;
  const haloArray = new Float32Array(haloCount * 3);
  for (let i = 0; i < haloCount; i++) {
    const angle = (i / haloCount) * Math.PI * 2;
    haloArray[i * 3] = Math.cos(angle) * 1.95;
    haloArray[i * 3 + 1] = Math.sin(angle) * 1.95;
  }
  const halo = toPoints(haloArray, pointMaterial(CYAN, 0.04, 0.9));
  group.add(core, halo);
  mats.push(core.material, halo.material);
  return {
    group,
    mats,
    update: (t) => {
      rings.forEach((ring, i) => ring.scale.setScalar(1 + 0.07 * Math.sin(t * 1.6 - i * 0.55)));
      halo.rotation.z = t * 0.2;
    },
  };
}

const BUILDERS = [buildSeed, buildBlocks, buildRings, buildNetwork, buildSwarm, buildPortal];

export default function JourneyScene({ stateRef, count, onFail }) {
  const hostRef = useRef(null);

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
    renderer.domElement.className = "journey-canvas";
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    scene.fog = new FogExp2(0x02060b, 0.055);
    const camera = new PerspectiveCamera(52, 1, 0.05, 80);

    const controls = [new Vector3(0, 0.4, 6)];
    for (let i = 0; i < count; i++) {
      controls.push(new Vector3(Math.sin(i * 1.1) * 2.4, Math.cos(i * 0.85) * 1.3, -i * 7.5));
    }
    const curve = new CatmullRomCurve3(controls, false, "centripetal");

    const spineGeometry = new BufferGeometry().setFromPoints(curve.getPoints(count * 40));
    scene.add(new Line(spineGeometry, lineMaterial(CYAN, 0.35)));

    const tunnelArray = new Float32Array(tier.tunnel * 3);
    const tunnelColors = new Float32Array(tier.tunnel * 3);
    const tmp = new Vector3();
    const teal = [0, 0.69, 0.65];
    const ice = [0.61, 0.97, 1];
    for (let i = 0; i < tier.tunnel; i++) {
      curve.getPoint(Math.random(), tmp);
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.7 + Math.pow(Math.random(), 0.7) * 3.2;
      tunnelArray[i * 3] = tmp.x + Math.cos(angle) * radius;
      tunnelArray[i * 3 + 1] = tmp.y + Math.sin(angle) * radius;
      tunnelArray[i * 3 + 2] = tmp.z + (Math.random() - 0.5) * 0.8;
      const mix = Math.random();
      tunnelColors[i * 3] = teal[0] + (ice[0] - teal[0]) * mix;
      tunnelColors[i * 3 + 1] = teal[1] + (ice[1] - teal[1]) * mix;
      tunnelColors[i * 3 + 2] = teal[2] + (ice[2] - teal[2]) * mix;
    }
    const tunnelGeometry = new BufferGeometry();
    tunnelGeometry.setAttribute("position", new BufferAttribute(tunnelArray, 3));
    tunnelGeometry.setAttribute("color", new BufferAttribute(tunnelColors, 3));
    scene.add(
      new Points(
        tunnelGeometry,
        new PointsMaterial({
          size: 0.06,
          map: getSprite(),
          vertexColors: true,
          transparent: true,
          opacity: 0.85,
          blending: AdditiveBlending,
          depthWrite: false,
          sizeAttenuation: true,
        })
      )
    );

    const nodes = Array.from({ length: count }, (_, i) => {
      const node = BUILDERS[i % BUILDERS.length]();
      node.t = (i + 1) / count;
      node.group.position.copy(curve.getPoint(node.t));
      node.group.scale.setScalar(1.1);
      node.mats.forEach((m) => {
        m.userData.base = m.opacity;
      });
      scene.add(node.group);
      return node;
    });

    const tMin = 1 / count;
    const camPos = new Vector3();
    const look = new Vector3();
    let smooth = stateRef.current.progress;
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
      if (camera.aspect >= 1.2) camera.setViewOffset(w, h, -w * 0.16, 0, w, h);
      else camera.setViewOffset(w, h, 0, h * 0.16, w, h);
      camera.updateProjectionMatrix();
    };

    const frame = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      time += dt;

      smooth += (stateRef.current.progress - smooth) * (1 - Math.exp(-dt * 5));
      const t = tMin + smooth * (1 - tMin);

      curve.getPoint(Math.max(0, t - LAG), camPos);
      curve.getPoint(Math.min(1, t), look);
      camera.position.set(
        camPos.x + Math.sin(time * 0.5) * 0.12,
        camPos.y + Math.cos(time * 0.4) * 0.08 + 0.15,
        camPos.z
      );
      camera.lookAt(look);

      nodes.forEach((node) => {
        const d = Math.abs(t - node.t);
        node.group.visible = d < 0.42;
        if (!node.group.visible) return;
        const prox = MathUtils.clamp(1 - d / 0.14, 0, 1);
        const near = MathUtils.clamp((camera.position.distanceTo(node.group.position) - 0.5) / 1.2, 0, 1);
        const factor = (0.25 + 0.75 * prox) * near;
        node.group.scale.setScalar(1.1 * (0.8 + 0.4 * prox));
        node.mats.forEach((m) => {
          m.opacity = m.userData.base * factor;
        });
        node.update(time);
      });

      renderer.render(scene, camera);
    };

    const start = () => {
      if (running) return;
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

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) object.material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, [stateRef, count, onFail]);

  return <div ref={hostRef} className="journey-scene" aria-hidden="true" />;
}   