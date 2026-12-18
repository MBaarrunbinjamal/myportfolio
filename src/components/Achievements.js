import { useEffect, useRef, useState } from "react";
import { achievements, typeLabels } from "../data/achievements";
import "./Achievements.css";

const pad = (n) => String(n).padStart(2, "0");
const imageUrl = (name) => `${process.env.PUBLIC_URL}/${name}`;
const count = achievements.length;

const stats = Object.keys(typeLabels)
  .map((type) => ({
    type,
    label: typeLabels[type],
    value: achievements.filter((a) => a.type === type).length,
  }))
  .filter((s) => s.value > 0);

export default function Achievements() {
  const [active, setActive] = useState(0);
  const [shot, setShot] = useState(0);
  const [zoom, setZoom] = useState(false);
  const holoRef = useRef(null);

  const item = achievements[active];
  const angle = (active * 360) / count;

  const select = (index) => {
    setActive(index);
    setShot(0);
  };

  useEffect(() => {
    if (!zoom) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setZoom(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

  const onTabKey = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      select((active + 1) % count);
    }
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      select((active - 1 + count) % count);
    }
  };

  const onMove = (event) => {
    const el = holoRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--ry", `${((px - 0.5) * 14).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${((0.5 - py) * 10).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };

  const onLeave = () => {
    const el = holoRef.current;
    if (!el) return;
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--rx", "0deg");
  };

  return (
    <section id="achievements" className="hall">
      <header className="hall-head">
        <p className="hall-label">Achievements</p>
        <h2 className="hall-title">Proof of work, on record</h2>
        <ul className="hall-stats">
          {stats.map((s) => (
            <li key={s.type}>
              <strong>{pad(s.value)}</strong>
              <span>{s.label}{s.value > 1 ? "s" : ""}</span>
            </li>
          ))}
        </ul>
      </header>

      <div className="hall-grid">
        <div className="hall-side">
          <div className="hall-orbit" aria-hidden="true">
            <svg viewBox="-150 -150 300 300">
              <circle r="120" className="hall-ring" />
              <circle r="84" className="hall-ring hall-ring-inner" />
              <circle r="46" className="hall-ring hall-ring-core" />
              <line x1="0" y1="-150" x2="0" y2="-132" className="hall-pointer" />
              <g className="hall-spin" style={{ transform: `rotate(${-angle}deg)` }}>
                {achievements.map((a, i) => {
                  const rad = (i * 2 * Math.PI) / count;
                  return (
                    <g key={a.id} transform={`translate(${(120 * Math.sin(rad)).toFixed(2)} ${(-120 * Math.cos(rad)).toFixed(2)})`}>
                      <g className="hall-node" style={{ transform: `rotate(${angle}deg)` }}>
                        <circle r="13" className={i === active ? "is-on" : ""} />
                        <text textAnchor="middle" dy="4">{pad(i + 1)}</text>
                      </g>
                    </g>
                  );
                })}
              </g>
            </svg>
            <div className="hall-orbit-core">
              <span>{typeLabels[item.type]}</span>
              <strong>{item.year}</strong>
            </div>
          </div>

          <div className="hall-tabs" role="tablist" aria-label="Achievements" onKeyDown={onTabKey}>
            {achievements.map((a, i) => (
              <button
                key={a.id}
                type="button"
                role="tab"
                aria-selected={i === active}
                tabIndex={i === active ? 0 : -1}
                className={i === active ? "is-active" : ""}
                onClick={() => select(i)}
              >
                <span>{pad(i + 1)}</span>
                {a.short}
                <em>{a.year}</em>
              </button>
            ))}
          </div>
        </div>

        <div className="hall-main" key={item.id}>
          <div
            ref={holoRef}
            className="hall-holo"
            onPointerMove={onMove}
            onPointerLeave={onLeave}
          >
            <button type="button" className="hall-holo-btn" onClick={() => setZoom(true)} aria-label="Enlarge certificate">
              <img
                src={imageUrl(item.images[shot])}
                alt={`${item.title} certificate`}
                loading="lazy"
                decoding="async"
              />
            </button>
            <span className="hall-corner hall-corner-tl" aria-hidden="true" />
            <span className="hall-corner hall-corner-tr" aria-hidden="true" />
            <span className="hall-corner hall-corner-bl" aria-hidden="true" />
            <span className="hall-corner hall-corner-br" aria-hidden="true" />
          </div>

          {item.images.length > 1 && (
            <div className="hall-thumbs">
              {item.images.map((image, i) => (
                <button
                  key={image}
                  type="button"
                  className={i === shot ? "is-active" : ""}
                  onClick={() => setShot(i)}
                  aria-label={`Show document ${i + 1}`}
                >
                  {pad(i + 1)}
                </button>
              ))}
            </div>
          )}

          <article className="hall-detail" aria-live="polite">
            <p className="hall-kind">
              {typeLabels[item.type]}
              <span>{item.year}</span>
            </p>
            <h3>{item.title}</h3>
            <p>{item.detail}</p>
          </article>
        </div>
      </div>

      {zoom && (
        <div className="hall-lightbox" role="dialog" aria-label="Certificate" onClick={() => setZoom(false)}>
          <img src={imageUrl(item.images[shot])} alt={`${item.title} certificate`} />
        </div>
      )}
    </section>
  );
}