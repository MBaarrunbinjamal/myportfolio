import { useEffect, useRef, useState } from "react";
import "./Header.css";

const links = [
  { id: "home", label: "Home" },
  { id: "journey", label: "journey" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "achievements", label: "Achievements" },
];

export default function Header() {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const barRef = useRef(null);

  useEffect(() => {
    const targets = [...links.map((item) => item.id), "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 24);
      if (barRef.current) {
        barRef.current.style.setProperty("--progress", max > 0 ? String(Math.min(1, y / max)) : "0");
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={`site-nav ${scrolled ? "site-scrolled" : ""} ${open ? "site-open" : ""}`}>
      <div className="nav-inner">
        <a className="nav-brand" href="#home" onClick={close} aria-label="Muhammad Baarrun, home">
          <span className="nav-mark" aria-hidden="true" />
          <span className="nav-wordmark">MBJ</span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          {links.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={active === item.id ? "is-active" : ""}
              aria-current={active === item.id ? "true" : undefined}
              onClick={close}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a className="nav-cta" href="#contact" onClick={close}>
          Connect
        </a>

        <button
          type="button"
          className="nav-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
        </button>
      </div>

      <div className="nav-progress" ref={barRef} aria-hidden="true">
        <span />
      </div>
    </header>
  );
}