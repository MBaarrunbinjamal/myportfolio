import { motion } from "framer-motion";
import NanoField from "./NanoField";
import "./Hero.css";

const socials = [
  { label: "GitHub", href: "https://github.com/MBaarrunbinjamal" },
  { label: "LinkedIn", href: "https://linkedin.com/in/MBaarrun" },
  { label: "Instagram", href: "https://instagram.com/mbaarrun.dev" },
  { label: "Discord", href: "https://discord.com/users/muhammadbaarrun" },
];

const rise = {
  hidden: { opacity: 0, y: 24 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, delay: 0.5 + i * 0.12, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function Hero() {
  return (
    <section id="home" className="hero">
      <NanoField className="hero-field" />

      <div className="hero-frame" aria-hidden="true">
        <span className="hero-corner hero-corner-tl" />
        <span className="hero-corner hero-corner-tr" />
        <span className="hero-corner hero-corner-bl" />
        <span className="hero-corner hero-corner-br" />
        <span className="hero-readout hero-readout-l">NANOVERSE // SUBJECT 001</span>
        <span className="hero-readout hero-readout-r">TOUCH THE FIELD TO SCATTER IT</span>
      </div>

      <div className="hero-copy">
        <motion.p className="hero-kicker" variants={rise} custom={0} initial="hidden" animate="show">
          <span className="hero-pulse" />
          Identity confirmed
        </motion.p>

        <motion.h1 className="hero-name" variants={rise} custom={1} initial="hidden" animate="show">
          <span>Muhammad</span>
          <span>Baarrun</span>
          <small>bin Jamal</small>
        </motion.h1>

        <motion.p className="hero-role" variants={rise} custom={2} initial="hidden" animate="show">
          Full Stack Web Developer
          <i aria-hidden="true">|</i>
          AI Engineer in Progress
        </motion.p>

        <motion.p className="hero-intro" variants={rise} custom={3} initial="hidden" animate="show">
          I build web products with React and Node, and I am exploring AI agents and intelligent
          systems. This is the universe where I experiment, build and learn.
        </motion.p>

        <motion.div className="hero-actions" variants={rise} custom={4} initial="hidden" animate="show">
          <a className="hero-btn hero-btn-solid" href="/Baarrun.pdf" download>
            Download CV
          </a>
          <a className="hero-btn hero-btn-ghost" href="#projects">
            Explore the work
          </a>
        </motion.div>

        <motion.ul className="hero-socials" variants={rise} custom={5} initial="hidden" animate="show">
          {socials.map((item) => (
            <li key={item.label}>
              <a href={item.href} target="_blank" rel="noopener noreferrer">
                {item.label}
              </a>
            </li>
          ))}
        </motion.ul>
      </div>

      <a className="hero-scroll" href="#about" aria-label="Scroll to about">
        <span />
        Scroll
      </a>
    </section>
  );
}