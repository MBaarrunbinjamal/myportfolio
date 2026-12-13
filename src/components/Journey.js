import { useCallback, useEffect, useRef, useState } from "react";
import JourneyScene from "./JourneyScene";
import { chapters } from "../data/journey";
import { getQuality } from "../lib/quality";
import "./Journey.css";

const pad = (n) => String(n).padStart(2, "0");

function StaticJourney() {
  return (
    <section id="journey" className="journey-static">
      <p className="journey-label">The Journey</p>
      <h2 className="journey-static-title">How I got here</h2>
      <ol className="journey-static-list">
        {chapters.map((chapter, i) => (
          <li key={chapter.id} className="journey-static-item">
            <span className="journey-num">{pad(i + 1)}</span>
            <div>
              <p className="journey-kind">{chapter.kind}</p>
              <h3>{chapter.title}</h3>
              <p>{chapter.text}</p>
              <ul className="journey-tags">
                {chapter.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function Journey() {
  const sectionRef = useRef(null);
  const stateRef = useRef({ progress: 0 });
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState(() => (getQuality().reducedMotion ? "static" : "scene"));

  const fallback = useCallback(() => setMode("static"), []);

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
      setActive(Math.round(p * (chapters.length - 1)));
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
  }, [mode]);

  const goTo = (index) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (total * index) / (chapters.length - 1), behavior: "smooth" });
  };

  if (mode === "static") return <StaticJourney />;

  const chapter = chapters[active];

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="journey"
      style={{ "--chapters": chapters.length }}
    >
      <div className="journey-stage">
        <JourneyScene stateRef={stateRef} count={chapters.length} onFail={fallback} />
        <div className="journey-scrim" aria-hidden="true" />

        <p className="journey-label journey-head">
          The Journey <span>{pad(active + 1)} / {pad(chapters.length)}</span>
        </p>

        <article className="journey-panel" key={chapter.id}>
          <p className="journey-kind">{chapter.kind}</p>
          <h2>{chapter.title}</h2>
          <p className="journey-text">{chapter.text}</p>
          <ul className="journey-tags">
            {chapter.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </article>

        <ol className="journey-rail" aria-label="Journey chapters">
          {chapters.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                className={i === active ? "is-active" : ""}
                aria-label={`Chapter ${i + 1}: ${item.title}`}
                aria-current={i === active ? "step" : undefined}
                onClick={() => goTo(i)}
              >
                <span>{item.title}</span>
              </button>
            </li>
          ))}
        </ol>

        <p className={`journey-hint ${active === 0 ? "" : "is-hidden"}`} aria-hidden="true">
          Scroll to travel
        </p>

        <ol className="sr-only">
          {chapters.map((item) => (
            <li key={item.id}>
              {item.title}. {item.text}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}