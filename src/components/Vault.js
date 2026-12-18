import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import VaultScene from "./VaultScene";
import { projects, statusLabels } from "../data/projects";
import { openProject, useHashRoute } from "../lib/route";
import { getQuality } from "../lib/quality";
import "./Vault.css";

const pad = (n) => String(n).padStart(2, "0");

const nextFrame = {
  slug: null,
  name: "Next specimen",
  category: "Incoming",
  status: "wip",
  tagline: "More projects are being added to the vault.",
  stack: [],
  images: [],
};

function StaticVault() {
  return (
    <section id="projects" className="vault-static">
      <p className="vault-label">Project Vault</p>
      <h2 className="vault-static-title">Selected projects</h2>
      <ul className="vault-static-grid">
        {projects.map((project) => (
          <li key={project.slug}>
            <button type="button" onClick={() => openProject(project.slug)}>
              <span className="vault-kind">{project.category}</span>
              <strong>{project.name}</strong>
              <span>{project.tagline}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Vault() {
  const sectionRef = useRef(null);
  const stateRef = useRef({ progress: 0, paused: false });
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [mode, setMode] = useState(() => (getQuality().reducedMotion ? "static" : "scene"));
  const route = useHashRoute();

  const items = useMemo(() => [...projects, nextFrame], []);

  useEffect(() => {
    stateRef.current.paused = route.type === "project";
  }, [route]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || near) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "120% 0px 120% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [near, mode]);

  useEffect(() => {
    if (mode !== "scene") return undefined;
    let frame = 0;

    const update = () => {
      frame = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      stateRef.current.progress = p;
      setActive(Math.round(p * (items.length - 1)));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [mode, items.length]);

  const fallback = useCallback(() => setMode("static"), []);
  const handleOpen = useCallback((item) => {
    if (item.slug) openProject(item.slug);
  }, []);

  const goTo = (index) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (total * index) / (items.length - 1), behavior: "smooth" });
  };

  if (mode === "static") return <StaticVault />;

  const item = items[active];

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="vault"
      style={{ "--frames": items.length }}
    >
      <div className="vault-stage">
        {near && (
          <VaultScene items={items} stateRef={stateRef} onOpen={handleOpen} onFail={fallback} />
        )}
        <div className="vault-scrim" aria-hidden="true" />

        <p className="vault-label vault-head">
          Project Vault <span>{pad(active + 1)} / {pad(items.length)}</span>
        </p>

        <article className="vault-panel" key={item.slug || "next"}>
          <p className="vault-kind">
            {item.category}
            <span className="vault-status" data-status={item.status}>
              {statusLabels[item.status]}
            </span>
          </p>
          <h2>{item.name}</h2>
          <p className="vault-text">{item.tagline}</p>
          {item.stack.length > 0 && (
            <ul className="vault-tags">
              {item.stack.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}
          {item.slug && (
            <div className="vault-actions">
              <button type="button" className="vault-btn" onClick={() => openProject(item.slug)}>
                Open dossier
              </button>
              {item.live && (
                <a className="vault-btn vault-btn-ghost" href={item.live} target="_blank" rel="noopener noreferrer">
                  Live demo
                </a>
              )}
            </div>
          )}
        </article>

        <ol className="vault-rail" aria-label="Projects">
          {items.map((entry, i) => (
            <li key={entry.slug || "next"}>
              <button
                type="button"
                className={i === active ? "is-active" : ""}
                aria-label={`Project ${i + 1}: ${entry.name}`}
                aria-current={i === active ? "step" : undefined}
                onClick={() => goTo(i)}
              >
                <span>{entry.name}</span>
              </button>
            </li>
          ))}
        </ol>

        <p className={`vault-hint ${active === 0 ? "" : "is-hidden"}`} aria-hidden="true">
          Scroll to fly through the vault · Click a frame to open it
        </p>

        <ul className="sr-only">
          {projects.map((project) => (
            <li key={project.slug}>
              <a href={`#/project/${project.slug}`}>{project.name}</a>: {project.tagline}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}