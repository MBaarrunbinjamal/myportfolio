import { useEffect, useState } from "react";
import "./Footer.css";

const year = new Date().getFullYear();

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "Journey", href: "#journey" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Achievements", href: "#achievements" },
  { label: "Contact", href: "#contact" },
];

const connectLinks = [
  { label: "GitHub", href: "https://github.com/MBaarrunbinjamal", external: true },
  { label: "LinkedIn", href: "https://linkedin.com/in/MBaarrun", external: true },
  { label: "Instagram", href: "https://instagram.com/mbaarrun.dev", external: true },
  { label: "Email", href: "mailto:mbaarrun2008@gmail.com" },
];

const clock = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Karachi",
});

export default function Footer() {
  const [time, setTime] = useState(() => clock.format(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => setTime(clock.format(new Date())), 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer className="footer">
      <div className="footer-beam" aria-hidden="true" />
      <div className="footer-grid">
        <div className="footer-brand">
          <a href="#home" className="footer-mark" aria-label="Back to the top">
            <span aria-hidden="true" />
            MBJ
          </a>
          <p>Full Stack Web Developer | AI Engineer in Progress</p>
          <p className="footer-status">
            <i aria-hidden="true" />
            Karachi, Pakistan · {time} PKT
          </p>
        </div>

        <nav className="footer-col" aria-label="Footer">
          <h2>Navigate</h2>
          <ul>
            {navLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer-col">
          <h2>Connect</h2>
          <ul>
            {connectLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="footer-base">
        <p>© {year} Muhammad Baarrun bin Jamal</p>
        <p>Built with React and Three.js</p>
        <button type="button" onClick={() => window.scrollTo({ top: 0 })}>
          Back to top <span aria-hidden="true">↑</span>
        </button>
      </div>
    </footer>
  );
}