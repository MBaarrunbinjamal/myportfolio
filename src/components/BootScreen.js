import { useEffect, useRef, useState } from "react";
import { bootChime, enableSound } from "../lib/sound";
import "./BootScreen.css";

const LINES = [
  { at: 300, text: "initializing nanoverse engine" },
  { at: 1000, text: "loading identity: muhammad baarrun bin jamal" },
  { at: 1800, text: "calibrating nanobot particle field" },
  { at: 2600, text: "mounting journey, skills and project vault" },
  { at: 3400, text: "all systems nominal" },
];

const DURATION = 4000;

function sampleText(width, height) {
  const off = document.createElement("canvas");
  off.width = width;
  off.height = height;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${Math.floor(height * 0.78)}px Orbitron, 'Segoe UI', sans-serif`;
  ctx.fillText("MBJ", width / 2, height / 2 + height * 0.04);
  const data = ctx.getImageData(0, 0, width, height).data;
  const points = [];
  const step = Math.max(3, Math.round(width / 150));
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (data[(y * width + x) * 4 + 3] > 128) points.push([x, y]);
    }
  }
  return points;
}

export default function BootScreen({ onComplete }) {
  const canvasRef = useRef(null);
  const barRef = useRef(null);
  const pctRef = useRef(null);
  const burstRef = useRef(false);
  const [shown, setShown] = useState(0);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const timers = LINES.map((line, i) => window.setTimeout(() => setShown(i + 1), line.at));
    timers.push(window.setTimeout(() => setReady(true), DURATION));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.min(560, window.innerWidth - 40);
    const height = Math.round(width * 0.36);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    let raf = 0;
    let disposed = false;
    let particles = [];
    let last = performance.now();
    const start = last;

    const run = (points) => {
      particles = points.map(([tx, ty]) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        tx,
        ty,
        vx: 0,
        vy: 0,
        s: 0.8 + Math.random() * 1.4,
        d: Math.random() * 0.5,
      }));

      const frame = (now) => {
        if (disposed) return;
        raf = requestAnimationFrame(frame);
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        const elapsed = (now - start) / 1000;
        const pct = Math.min(100, Math.round((elapsed / (DURATION / 1000)) * 100));
        if (barRef.current) barRef.current.style.transform = `scaleX(${pct / 100})`;
        if (pctRef.current) pctRef.current.textContent = `${pct}%`;

        ctx.clearRect(0, 0, width, height);
        ctx.globalCompositeOperation = "lighter";
        const k = 1 - Math.exp(-dt * 3.4);
        const bursting = burstRef.current;
        particles.forEach((p) => {
          if (bursting) {
            p.vx += (Math.random() - 0.5) * 40 * dt * 60;
            p.vy += (Math.random() - 0.5) * 40 * dt * 60;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
          } else if (elapsed > p.d) {
            p.x += (p.tx - p.x) * k + Math.sin(now / 400 + p.tx) * 0.05;
            p.y += (p.ty - p.y) * k + Math.cos(now / 400 + p.ty) * 0.05;
          }
          ctx.fillStyle = p.s > 1.6 ? "rgba(155,248,255,0.95)" : "rgba(0,245,255,0.85)";
          ctx.fillRect(p.x, p.y, p.s, p.s);
        });
      };
      raf = requestAnimationFrame(frame);
    };

    const begin = () => {
      if (disposed) return;
      run(sampleText(width, height));
    };

    if (document.fonts && document.fonts.load) {
      Promise.race([
        document.fonts.load("700 80px Orbitron"),
        new Promise((resolve) => window.setTimeout(resolve, 900)),
      ]).then(begin, begin);
    } else {
      begin();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
    };
  }, []);

  const enter = (withSound) => {
    if (leaving) return;
    if (withSound && enableSound()) bootChime();
    burstRef.current = true;
    setLeaving(true);
    window.setTimeout(onComplete, 900);
  };

  return (
    <div className={`boot-screen ${leaving ? "is-leaving" : ""}`} role="dialog" aria-label="Loading portfolio">
      <div className="boot-grid" aria-hidden="true" />
      <div className="boot-center">
        <canvas ref={canvasRef} className="boot-canvas" aria-hidden="true" />
        <p className="boot-name">Muhammad Baarrun bin Jamal</p>
        <p className="boot-role">Full Stack Web Developer | AI Engineer in Progress</p>

        <ul className="boot-log" aria-live="polite">
          {LINES.slice(0, shown).map((line) => (
            <li key={line.text}>
              <span>&gt; {line.text}</span>
              <em>ok</em>
            </li>
          ))}
        </ul>

        <div className="boot-meter" aria-hidden="true">
          <span ref={barRef} />
        </div>
        <p className="boot-pct" ref={pctRef} aria-hidden="true">
          0%
        </p>

        <div className={`boot-actions ${ready ? "is-ready" : ""}`}>
          <button type="button" className="boot-enter" onClick={() => enter(false)} disabled={!ready}>
            Enter the Nanoverse
          </button>
          <button
            type="button"
            className="boot-enter boot-enter-ghost"
            onClick={() => enter(true)}
            disabled={!ready}
          >
            Enter with sound
          </button>
        </div>
      </div>
      <p className="boot-hint">Press Esc to skip</p>
    </div>
  );
}