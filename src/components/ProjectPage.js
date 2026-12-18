import { useEffect, useRef, useState } from "react";
import { projects, statusLabels } from "../data/projects";
import { closeProject, openProject, useHashRoute } from "../lib/route";
import "./ProjectPage.css";

const pad = (n) => String(n).padStart(2, "0");
const imageUrl = (name) => `${process.env.PUBLIC_URL}/${name}`;

function Dossier({ project, index }) {
  const rootRef = useRef(null);
  const [zoom, setZoom] = useState(null);

  useEffect(() => {
    const previousTitle = document.title;
    const previousFocus = document.activeElement;
    document.title = `${project.name} | Muhammad Baarrun`;
    document.body.style.overflow = "hidden";
    if (rootRef.current) rootRef.current.scrollTop = 0;
    if (rootRef.current) rootRef.current.focus();
    return () => {
      document.title = previousTitle;
      document.body.style.overflow = "";
      if (previousFocus && previousFocus.focus) previousFocus.focus();
    };
  }, [project]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      if (zoom !== null) setZoom(null);
      else closeProject();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const sections = [
    ["What it is", project.summary],
    ["The problem it addresses", project.problem],
    ["Why I built it", project.why],
    ["My contribution", project.role],
  ].filter(([, text]) => text);

  return (
    <div
      ref={rootRef}
      className="dossier"
      role="dialog"
      aria-modal="true"
      aria-label={project.name}
      tabIndex={-1}
    >
      <div className="dossier-bar">
        <button type="button" className="dossier-back" onClick={closeProject}>
          <span aria-hidden="true">←</span> Back to the vault
        </button>
        <span className="dossier-count">
          Project {pad(index + 1)} / {pad(projects.length)}
        </span>
      </div>

      <header className="dossier-hero">
        <p className="dossier-kind">
          {project.category}
          <span className="dossier-status" data-status={project.status}>
            {statusLabels[project.status]}
          </span>
        </p>
        <h1>{project.name}</h1>
        <p className="dossier-tagline">{project.tagline}</p>
        <ul className="dossier-tags">
          {project.stack.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <div className="dossier-actions">
          {project.live && (
            <a className="dossier-btn" href={project.live} target="_blank" rel="noopener noreferrer">
              Live demo
            </a>
          )}
          {project.github && (
            <a
              className="dossier-btn dossier-btn-ghost"
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              Source on GitHub
            </a>
          )}
        </div>
      </header>

      <div className="dossier-body">
        {sections.map(([title, text]) => (
          <section key={title} className="dossier-section">
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}

        {project.features.length > 0 && (
          <section className="dossier-section">
            <h2>Key features</h2>
            <ul className="dossier-features">
              {project.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </section>
        )}

        {project.images.length > 0 && (
          <section className="dossier-section">
            <h2>Screens</h2>
            <ul className="dossier-gallery">
              {project.images.map((image, i) => (
                <li key={image}>
                  <button type="button" onClick={() => setZoom(i)} aria-label={`Enlarge screenshot ${i + 1}`}>
                    <img
                      src={imageUrl(image)}
                      alt={`${project.name} screenshot ${i + 1}`}
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav className="dossier-nav" aria-label="Other projects">
          <button type="button" onClick={() => openProject(prev.slug)}>
            <span>Previous</span>
            {prev.name}
          </button>
          <button type="button" onClick={() => openProject(next.slug)}>
            <span>Next</span>
            {next.name}
          </button>
        </nav>
      </div>

      {zoom !== null && (
        <div className="dossier-lightbox" role="dialog" aria-label="Screenshot" onClick={() => setZoom(null)}>
          <img src={imageUrl(project.images[zoom])} alt={`${project.name} screenshot ${zoom + 1}`} />
        </div>
      )}
    </div>
  );
}

export default function ProjectPage() {
  const route = useHashRoute();
  if (route.type !== "project") return null;
  const index = projects.findIndex((p) => p.slug === route.slug);
  if (index < 0) return null;
  return <Dossier key={route.slug} project={projects[index]} index={index} />;
}