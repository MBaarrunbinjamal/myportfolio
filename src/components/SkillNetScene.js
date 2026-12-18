import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  MathUtils,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Quaternion,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
import { getQuality } from "../lib/quality";
import { getSprite } from "../lib/sprite";

const RADIUS = 2.5;
const CAM_Z = 11;
const MAX_NODES = 64;
const PALETTE = [
  [0, 0.96, 1],
  [0, 0.69, 0.65],
  [0.61, 0.97, 1],
];

const TIER = {
  high: { cloud: 9000, dpr: 2 },
  mid: { cloud: 5500, dpr: 1.5 },
  low: { cloud: 2500, dpr: 1 },
};

const CLOUD_VERTEX = `
uniform float uTime;
uniform float uEmph[64];
uniform float uSize;
uniform float uPixelRatio;
attribute float aNode;
attribute vec4 aSeed;
attribute vec3 aColor;
varying float vAlpha;
varying vec3 vColor;

void main() {
  float e = uEmph[int(aNode + 0.5)];
  float r = (0.1 + aSeed.x * 0.42) * (0.65 + e * 0.9);
  float a1 = aSeed.y * 6.2831853 + uTime * (0.4 + aSeed.z * 1.1);
  float a2 = aSeed.w * 6.2831853 + uTime * (0.3 + aSeed.x * 0.8);
  vec3 off = vec3(cos(a1) * cos(a2), sin(a2), sin(a1) * cos(a2)) * r;
  float tick = floor(uTime * 3.0 + aSeed.x * 20.0);
  float q = step(0.985, fract(sin(tick * 12.9898 + aSeed.y * 78.233) * 43758.5453));
  off *= 1.0 + q * 1.8;
  vec4 mv = modelViewMatrix * vec4(position + off, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPixelRatio * (0.6 + aSeed.z * 0.8) * (1.0 + e * 0.5) * (9.0 / -mv.z);
  vAlpha = (0.18 + e * 0.82) * (0.6 + 0.4 * sin(uTime * 2.0 + aSeed.x * 30.0)) * (1.0 + q);
  vColor = aColor;
}
`;

const CLOUD_FRAGMENT = `
varying float vAlpha;
varying vec3 vColor;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(vColor, soft * vAlpha);
}
`;

function buildLayout({ categories, skills, links }) {
  const nodes = [];
  const index = {};
  const count = categories.length;

  categories.forEach((cat, i) => {
    const y = 1 - ((i + 0.5) / count) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = i * 2.39996;
    const dir = new Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r);
    index[cat.id] = nodes.length;
    nodes.push({
      kind: "hub",
      id: cat.id,
      cat: cat.id,
      name: cat.label,
      pos: dir.clone().multiplyScalar(RADIUS),
      dir,
      color: PALETTE[i % PALETTE.length],
    });
  });

  categories.forEach((cat, ci) => {
    const hub = nodes[index[cat.id]];
    const u = hub.dir;
    const ref = Math.abs(u.y) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0);
    const t1 = new Vector3().crossVectors(u, ref).normalize();
    const t2 = new Vector3().crossVectors(u, t1);
    skills
      .filter((s) => s.cat === cat.id)
      .forEach((skill, k) => {
        const angle = k * 2.39996 + ci;
        const rad = 0.5 + 0.2 * Math.sqrt(k + 1);
        const pos = hub.pos
          .clone()
          .addScaledVector(t1, Math.cos(angle) * rad)
          .addScaledVector(t2, Math.sin(angle) * rad);
        index[skill.id] = nodes.length;
        nodes.push({
          kind: "skill",
          id: skill.id,
          cat: cat.id,
          name: skill.name,
          pos,
          dir: pos.clone().normalize(),
          color: hub.color,
        });
      });
  });

  const adjacency = nodes.map(() => new Set());
  const crossLinks = [];
  links.forEach(([a, b]) => {
    const i = index[a];
    const j = index[b];
    if (i === undefined || j === undefined) return;
    adjacency[i].add(j);
    adjacency[j].add(i);
    crossLinks.push([i, j]);
  });

  const hubEdges = [];
  nodes.forEach((node, i) => {
    if (node.kind === "skill") hubEdges.push([index[node.cat], i]);
  });

  return { nodes, index, adjacency, crossLinks, hubEdges };
}

function computeTargets(layout, selected, out) {
  const { nodes, index, adjacency } = layout;
  nodes.forEach((node, i) => {
    let v;
    if (!selected) {
      v = node.kind === "hub" ? 1 : 0.55;
    } else if (selected.type === "cat") {
      v = node.cat === selected.id ? 1 : node.kind === "hub" ? 0.35 : 0.15;
    } else {
      const si = index[selected.id];
      if (i === si) v = 1;
      else if (adjacency[si].has(i)) v = 0.8;
      else if (node.kind === "hub") v = node.cat === nodes[si].cat ? 0.75 : 0.3;
      else v = 0.15;
    }
    out[i] = v;
  });
}

function ringMaterial(opacity) {
  return new LineBasicMaterial({
    color: 0x9bf8ff,
    transparent: true,
    opacity,
    blending: AdditiveBlending,
    depthWrite: false,
  });
}

function makeRing(opacity) {
  const segments = 64;
  const array = new Float32Array(segments * 3);
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    array[i * 3] = Math.cos(a) * 0.3;
    array[i * 3 + 1] = Math.sin(a) * 0.3;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(array, 3));
  const ring = new LineLoop(geometry, ringMaterial(opacity));
  ring.visible = false;
  return ring;
}

export default function SkillNetScene({ data, stateRef, onPick, onFail }) {
  const hostRef = useRef(null);
  const pickRef = useRef(onPick);

  useEffect(() => {
    pickRef.current = onPick;
  }, [onPick]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const quality = getQuality();
    const tier = TIER[quality.tier] || TIER.mid;
    const reduced = quality.reducedMotion;

    let renderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "default" });
    } catch (error) {
      onFail();
      return undefined;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier.dpr));
    renderer.domElement.className = "skillnet-canvas";
    host.appendChild(renderer.domElement);

    const labelLayer = document.createElement("div");
    labelLayer.className = "skillnet-labels";
    host.appendChild(labelLayer);

    const layout = buildLayout(data);
    const { nodes, index, crossLinks, hubEdges } = layout;
    const total = nodes.length;

    const scene = new Scene();
    const camera = new PerspectiveCamera(40, 1, 0.1, 60);
    camera.position.z = CAM_Z;
    const world = new Group();
    scene.add(world);

    const emph = new Float32Array(MAX_NODES).fill(0.5);
    const targets = new Float32Array(MAX_NODES).fill(0.5);

    const weights = nodes.map((n) => (n.kind === "hub" ? 3 : 1));
    const weightSum = weights.reduce((a, b) => a + b, 0);
    const cloudPos = [];
    const cloudNode = [];
    const cloudSeed = [];
    const cloudColor = [];
    nodes.forEach((node, i) => {
      const n = Math.floor((tier.cloud * weights[i]) / weightSum);
      for (let k = 0; k < n; k++) {
        cloudPos.push(node.pos.x, node.pos.y, node.pos.z);
        cloudNode.push(i);
        cloudSeed.push(Math.random(), Math.random(), Math.random(), Math.random());
        cloudColor.push(node.color[0], node.color[1], node.color[2]);
      }
    });
    const cloudGeometry = new BufferGeometry();
    cloudGeometry.setAttribute("position", new BufferAttribute(new Float32Array(cloudPos), 3));
    cloudGeometry.setAttribute("aNode", new BufferAttribute(new Float32Array(cloudNode), 1));
    cloudGeometry.setAttribute("aSeed", new BufferAttribute(new Float32Array(cloudSeed), 4));
    cloudGeometry.setAttribute("aColor", new BufferAttribute(new Float32Array(cloudColor), 3));
    const cloudMaterial = new ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uEmph: { value: emph },
        uSize: { value: 2.4 },
        uPixelRatio: { value: renderer.getPixelRatio() },
      },
      vertexShader: CLOUD_VERTEX,
      fragmentShader: CLOUD_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const cloud = new Points(cloudGeometry, cloudMaterial);
    cloud.frustumCulled = false;
    world.add(cloud);

    const makeDots = (list, size) => {
      const positions = new Float32Array(list.length * 3);
      const colors = new Float32Array(list.length * 3);
      list.forEach((i, k) => {
        positions.set([nodes[i].pos.x, nodes[i].pos.y, nodes[i].pos.z], k * 3);
      });
      const geometry = new BufferGeometry();
      geometry.setAttribute("position", new BufferAttribute(positions, 3));
      geometry.setAttribute("color", new BufferAttribute(colors, 3));
      const material = new PointsMaterial({
        size,
        map: getSprite(),
        vertexColors: true,
        transparent: true,
        blending: AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      });
      const points = new Points(geometry, material);
      points.frustumCulled = false;
      world.add(points);
      return { list, colors, geometry, points };
    };

    const hubIds = nodes.map((n, i) => (n.kind === "hub" ? i : -1)).filter((i) => i >= 0);
    const skillIds = nodes.map((n, i) => (n.kind === "skill" ? i : -1)).filter((i) => i >= 0);
    const hubDots = makeDots(hubIds, 0.42);
    const skillDots = makeDots(skillIds, 0.24);

    const edgeList = [
      ...hubEdges.map(([a, b]) => ({ a, b, cross: false })),
      ...crossLinks.map(([a, b]) => ({ a, b, cross: true })),
    ];
    const edgePositions = new Float32Array(edgeList.length * 6);
    const edgeColors = new Float32Array(edgeList.length * 6);
    edgeList.forEach((e, i) => {
      edgePositions.set([nodes[e.a].pos.x, nodes[e.a].pos.y, nodes[e.a].pos.z], i * 6);
      edgePositions.set([nodes[e.b].pos.x, nodes[e.b].pos.y, nodes[e.b].pos.z], i * 6 + 3);
    });
    const edgeGeometry = new BufferGeometry();
    edgeGeometry.setAttribute("position", new BufferAttribute(edgePositions, 3));
    edgeGeometry.setAttribute("color", new BufferAttribute(edgeColors, 3));
    const edgeMaterial = new LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    });
    world.add(new LineSegments(edgeGeometry, edgeMaterial));

    const runnerCount = Math.min(24, crossLinks.length * 2);
    const runnerPositions = new Float32Array(runnerCount * 3);
    const runnerGeometry = new BufferGeometry();
    runnerGeometry.setAttribute("position", new BufferAttribute(runnerPositions, 3));
    const runnerMaterial = new PointsMaterial({
      size: 0.14,
      color: 0x9bf8ff,
      map: getSprite(),
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const runnerPoints = new Points(runnerGeometry, runnerMaterial);
    runnerPoints.frustumCulled = false;
    world.add(runnerPoints);
    const runners = Array.from({ length: runnerCount }, (_, i) => ({
      link: i % crossLinks.length,
      offset: Math.random(),
      speed: 0.12 + Math.random() * 0.2,
    }));

    const selectRing = makeRing(0.9);
    const hoverRing = makeRing(0.5);
    scene.add(selectRing, hoverRing);

    const labels = nodes.map((node) => {
      const el = document.createElement("span");
      el.className = `skillnet-label skillnet-label-${node.kind}`;
      el.textContent = node.name;
      labelLayer.appendChild(el);
      return el;
    });

    const sx = new Float32Array(total);
    const sy = new Float32Array(total);
    const sd = new Float32Array(total);
    const tmp = new Vector3();
    const yAxis = new Vector3(0, 1, 0);
    const xAxis = new Vector3(1, 0, 0);
    const zAxis = new Vector3(0, 0, 1);
    const qa = new Quaternion();
    const qb = new Quaternion();
    const focusQ = new Quaternion();

    let width = 1;
    let height = 1;
    let hover = -1;
    let focusActive = false;
    let lastKey = "none";
    let dragging = false;
    let moved = 0;
    let lastX = 0;
    let lastY = 0;
    const spin = { x: 0, y: 0 };
    let time = 0;
    let lastTime = 0;
    let raf = 0;
    let running = false;
    let visible = false;

    const layoutSize = () => {
      width = host.clientWidth || 1;
      height = host.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const nearest = (px, py) => {
      let best = -1;
      let bestScore = Infinity;
      for (let i = 0; i < total; i++) {
        const limit = nodes[i].kind === "hub" ? 30 : 22;
        const dx = sx[i] - px;
        const dy = sy[i] - py;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > limit) continue;
        const score = dist - sd[i] * 10;
        if (score < bestScore) {
          bestScore = score;
          best = i;
        }
      }
      return best;
    };

    const localPoint = (event) => {
      const rect = host.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const onPointerDown = (event) => {
      dragging = true;
      moved = 0;
      lastX = event.clientX;
      lastY = event.clientY;
      spin.x = 0;
      spin.y = 0;
    };

    const onPointerMove = (event) => {
      const p = localPoint(event);
      if (!dragging) {
        hover = nearest(p.x, p.y);
        host.style.cursor = hover >= 0 ? "pointer" : "grab";
        return;
      }
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 6) {
        focusActive = false;
        host.style.cursor = "grabbing";
        spin.y = dx * 0.006;
        spin.x = event.pointerType === "touch" ? 0 : dy * 0.006;
        qa.setFromAxisAngle(yAxis, spin.y);
        qb.setFromAxisAngle(xAxis, spin.x);
        world.quaternion.premultiply(qa).premultiply(qb);
      }
    };

    const onPointerUp = (event) => {
      const wasDrag = moved > 6;
      dragging = false;
      host.style.cursor = "grab";
      if (!wasDrag) {
        const p = localPoint(event);
        const hit = nearest(p.x, p.y);
        if (hit >= 0) pickRef.current(nodes[hit]);
      }
    };

    const onPointerLeave = () => {
      hover = -1;
    };

    const onPointerCancel = () => {
      dragging = false;
    };

    const updateSelectionFocus = (selected) => {
      const key = selected ? `${selected.type}:${selected.id}` : "none";
      if (key === lastKey) return;
      lastKey = key;
      computeTargets(layout, selected, targets);
      if (!selected) {
        focusActive = false;
        return;
      }
      const node = nodes[index[selected.id]];
      focusQ.setFromUnitVectors(node.dir, zAxis);
      focusActive = true;
    };

    const frame = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!reduced) time += dt;

      const selected = stateRef.current.selected;
      updateSelectionFocus(selected);

      if (focusActive) {
        world.quaternion.slerp(focusQ, 1 - Math.exp(-dt * 3.5));
      } else if (!dragging) {
        if (Math.abs(spin.x) > 0.00005 || Math.abs(spin.y) > 0.00005) {
          qa.setFromAxisAngle(yAxis, spin.y * dt * 60);
          qb.setFromAxisAngle(xAxis, spin.x * dt * 60);
          world.quaternion.premultiply(qa).premultiply(qb);
          const decay = Math.exp(-dt * 3.5);
          spin.x *= decay;
          spin.y *= decay;
        } else if (!reduced && !selected) {
          qa.setFromAxisAngle(yAxis, dt * 0.12);
          world.quaternion.premultiply(qa);
        }
      }

      const ease = 1 - Math.exp(-dt * 6);
      for (let i = 0; i < total; i++) {
        const goal = i === hover ? Math.max(targets[i], 0.9) : targets[i];
        emph[i] += (goal - emph[i]) * ease;
      }
      cloudMaterial.uniforms.uTime.value = time;

      [hubDots, skillDots].forEach((dots) => {
        dots.list.forEach((i, k) => {
          const e = 0.25 + emph[i] * 0.95;
          const c = nodes[i].color;
          dots.colors[k * 3] = c[0] * e;
          dots.colors[k * 3 + 1] = c[1] * e;
          dots.colors[k * 3 + 2] = c[2] * e;
        });
        dots.geometry.attributes.color.needsUpdate = true;
      });

      edgeList.forEach((edge, i) => {
        const v = (emph[edge.a] + emph[edge.b]) * 0.5;
        const k = edge.cross ? 0.12 + v * 0.7 : 0.06 + v * 0.4;
        const r = 0;
        const g = edge.cross ? 0.96 : 0.69;
        const b = edge.cross ? 1 : 0.65;
        edgeColors[i * 6] = r;
        edgeColors[i * 6 + 1] = g * k;
        edgeColors[i * 6 + 2] = b * k;
        edgeColors[i * 6 + 3] = r;
        edgeColors[i * 6 + 4] = g * k;
        edgeColors[i * 6 + 5] = b * k;
      });
      edgeGeometry.attributes.color.needsUpdate = true;

      runners.forEach((runner, i) => {
        const [a, b] = crossLinks[runner.link];
        const t = (time * runner.speed + runner.offset) % 1;
        const pa = nodes[a].pos;
        const pb = nodes[b].pos;
        runnerPositions[i * 3] = pa.x + (pb.x - pa.x) * t;
        runnerPositions[i * 3 + 1] = pa.y + (pb.y - pa.y) * t;
        runnerPositions[i * 3 + 2] = pa.z + (pb.z - pa.z) * t;
      });
      runnerGeometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);

      world.updateMatrixWorld();
      for (let i = 0; i < total; i++) {
        tmp.copy(nodes[i].pos).applyMatrix4(world.matrixWorld);
        const depth = MathUtils.clamp((tmp.z + RADIUS * 1.4) / (RADIUS * 2.8), 0, 1);
        sd[i] = depth;
        tmp.project(camera);
        sx[i] = (tmp.x * 0.5 + 0.5) * width;
        sy[i] = (-tmp.y * 0.5 + 0.5) * height;
        const el = labels[i];
        let strength;
        if (nodes[i].kind === "hub") strength = emph[i];
        else if (i === hover) strength = 1;
        else strength = selected ? MathUtils.clamp((emph[i] - 0.5) / 0.4, 0, 1) : 0;
        const opacity = strength * (0.3 + depth * 0.7);
        el.style.opacity = opacity.toFixed(2);
        el.style.transform = `translate3d(${sx[i].toFixed(1)}px, ${sy[i].toFixed(1)}px, 0) translate(-50%, ${
          nodes[i].kind === "hub" ? 22 : 16
        }px)`;
      }

      const place = (ring, i, scale) => {
        if (i < 0) {
          ring.visible = false;
          return;
        }
        ring.visible = true;
        tmp.copy(nodes[i].pos).applyMatrix4(world.matrixWorld);
        ring.position.copy(tmp);
        ring.quaternion.copy(camera.quaternion);
        ring.scale.setScalar(scale * (nodes[i].kind === "hub" ? 1.5 : 1));
      };

      const selIndex = selected ? index[selected.id] : -1;
      place(selectRing, selIndex, 1 + Math.sin(time * 3) * 0.06);
      place(hoverRing, hover === selIndex ? -1 : hover, 1);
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

    const resizeObserver = new ResizeObserver(layoutSize);

    computeTargets(layout, stateRef.current.selected, targets);
    emph.set(targets);
    world.rotation.set(0.35, -0.6, 0);
    host.style.cursor = "grab";
    layoutSize();
    resizeObserver.observe(host);
    observer.observe(host);
    document.addEventListener("visibilitychange", onVisibility);
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    host.addEventListener("pointerdown", onPointerDown);
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      host.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) object.material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      if (labelLayer.parentNode === host) host.removeChild(labelLayer);
    };
  }, [data, stateRef, onFail]);

  return <div ref={hostRef} className="skillnet-scene" aria-hidden="true" />;
}