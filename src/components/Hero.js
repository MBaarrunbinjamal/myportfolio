import React, { useEffect, useRef } from "react";
import "./Hero.css";

import NanoParticleField from "./NanoParticleField";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import {
  faInstagram,
  faLinkedin,
  faGithub,
  faDiscord,
} from "@fortawesome/free-brands-svg-icons";

import {
  faBriefcase,
  faCode,
  faCalendarAlt,
} from "@fortawesome/free-solid-svg-icons";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 32,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: EASE,
    },
  },
};

const fadeLeft = {
  hidden: {
    opacity: 0,
    x: -40,
  },
  show: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.8,
      ease: EASE,
    },
  },
};

const fadeRight = {
  hidden: {
    opacity: 0,
    x: 60,
    scale: 0.92,
  },
  show: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      duration: 0.9,
      ease: EASE,
    },
  },
};

const socialIcons = [
  {
    icon: faInstagram,
    href: "https://instagram.com/mbaarrun.dev",
    label: "Instagram",
  },
  {
    icon: faLinkedin,
    href: "https://linkedin.com/in/MBaarrun",
    label: "LinkedIn",
  },
  {
    icon: faGithub,
    href: "https://github.com/MBaarrunbinjamal/MBaarrunbinjamal.git",
    label: "GitHub",
  },
  {
    icon: faDiscord,
    href: "https://discord.com/users/muhammadbaarrun",
    label: "Discord",
  },
];

const stats = [
  {
    icon: faBriefcase,
    num: 6,
    label: "Projects",
  },
  {
    icon: faCode,
    num: 13,
    label: "Skills",
  },
  {
    icon: faCalendarAlt,
    num: 2,
    label: "Experience",
  },
];

function Counter({ target }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.round(v));

  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          count.set(target);
        }
      },
      {
        threshold: 0.5,
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [count, target]);

  return (
    <motion.span
      ref={ref}
      style={{
        display: "inline-block",
      }}
    >
      {rounded}
    </motion.span>
  );
}

function SocialBtn({ icon, href, label }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const sx = useSpring(x, {
    stiffness: 200,
    damping: 18,
  });

  const sy = useSpring(y, {
    stiffness: 200,
    damping: 18,
  });

  const ref = useRef(null);

  const handleMove = (e) => {
    if (!ref.current) return;

    const r = ref.current.getBoundingClientRect();

    x.set((e.clientX - r.left - r.width / 2) * 0.4);
    y.set((e.clientY - r.top - r.height / 2) * 0.4);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      ref={ref}
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        x: sx,
        y: sy,
        display: "inline-flex",
      }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      variants={fadeUp}
      whileHover={{
        scale: 1.18,
      }}
      whileTap={{
        scale: 0.88,
      }}
    >
      <div className="circle">
        <FontAwesomeIcon
          icon={icon}
          className="social-icon"
        />
      </div>
    </motion.a>
  );
}

const Hero = ({ children }) => {
  return (
    <section id="home" className="hero-section">

      {/* THREE.JS PARTICLE ENVIRONMENT */}
      <NanoParticleField />

      {/* HOLOGRAPHIC OVERLAY */}
      <div className="hero-overlay" />

      {/* EXISTING CHILD COMPONENTS */}
      {children}

      <div className="hero-container">

        <div className="hero-grid">

          {/* LEFT CONTENT */}
          <motion.div
            className="hero-left"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >

            <motion.p
              className="hero-greeting"
              variants={fadeLeft}
            >
              <b>Hi I am</b>
            </motion.p>

            <motion.hr
              className="hero-hr"
              initial={{
                scaleX: 0,
                opacity: 0,
              }}
              animate={{
                scaleX: 1,
                opacity: 1,
              }}
              transition={{
                duration: 0.7,
                delay: 0.35,
                ease: EASE,
              }}
              style={{
                originX: 0,
              }}
            />

            <motion.h4
              className="hero-name"
              variants={fadeUp}
            >
              {"Muhammad Baarrun bin Jamal".split("").map((ch, i) => (
                <motion.span
                  key={i}
                  initial={{
                    opacity: 0,
                    y: 16,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    delay: 0.45 + i * 0.018,
                    duration: 0.4,
                    ease: EASE,
                  }}
                  style={{
                    display: "inline-block",
                    whiteSpace: "pre",
                  }}
                >
                  {ch}
                </motion.span>
              ))}
            </motion.h4>

            <motion.h1
              className="hero-title"
              variants={fadeUp}
            >
              Full Stack Web Developer

              <motion.span
                className="hero-title-line"
                initial={{
                  scaleX: 0,
                }}
                animate={{
                  scaleX: 1,
                }}
                transition={{
                  delay: 1.1,
                  duration: 0.8,
                  ease: EASE,
                }}
                style={{
                  originX: 0,
                }}
              />
            </motion.h1>

            {/* SOCIAL LINKS */}
            <motion.div
              className="social-row"
              variants={containerVariants}
            >
              {socialIcons.map((s) => (
                <SocialBtn
                  key={s.label}
                  {...s}
                />
              ))}
            </motion.div>

            {/* DOWNLOAD CV */}
            <motion.div
              className="btn-row"
              variants={fadeUp}
            >
              <a
                href="Baarrun.pdf"
                download
                target="_blank"
                rel="noopener noreferrer"
              >
                <motion.button
                  className="butn"
                  whileHover={{
                    scale: 1.06,
                    y: -3,
                  }}
                  whileTap={{
                    scale: 0.94,
                  }}
                  initial={{
                    opacity: 0,
                    y: 24,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    delay: 0.9,
                    duration: 0.55,
                    ease: EASE,
                  }}
                >
                  <span className="button-glow" />
                  <b>Download CV</b>
                </motion.button>
              </a>
            </motion.div>

            {/* STATISTICS */}
            <motion.div
              className="stats-row"
              variants={containerVariants}
              initial="hidden"
              animate="show"
            >
              {stats.map(({ icon, num, label }, i) => (
                <motion.div
                  className="ma"
                  key={label}
                  variants={fadeUp}
                  transition={{
                    delay: 1.1 + i * 0.1,
                  }}
                  whileHover={{
                    y: -6,
                    scale: 1.06,
                  }}
                >
                  <motion.div
                    animate={{
                      rotate: [0, -8, 8, 0],
                    }}
                    transition={{
                      delay: 1.6 + i * 0.2,
                      duration: 0.5,
                    }}
                  >
                    <FontAwesomeIcon
                      icon={icon}
                      className="icon"
                    />
                  </motion.div>

                  <h2>
                    <Counter target={num} />
                  </h2>

                  <p>{label}</p>
                </motion.div>
              ))}
            </motion.div>

          </motion.div>

          {/* RIGHT HOLOGRAPHIC PORTRAIT */}
          <motion.div
            className="hero-right"
            variants={fadeRight}
            initial="hidden"
            animate="show"
          >

            <div className="glow-pulse" />

            <div className="orbit-ring orbit-ring--spin1">
              <div className="orbit-dot orbit-dot--1" />
            </div>

            <div className="orbit-ring orbit-ring--spin2">
              <div className="orbit-dot orbit-dot--2" />
            </div>

            {/* HOLOGRAPHIC CORNERS */}
            <div className="tech-bracket tech-bracket--tl" />
            <div className="tech-bracket tech-bracket--tr" />
            <div className="tech-bracket tech-bracket--bl" />
            <div className="tech-bracket tech-bracket--br" />

            {/* ENERGY CORE */}
            <motion.div
              className="bigcircle"
              animate={{
                rotate: 360,
              }}
              transition={{
                duration: 28,
                repeat: Infinity,
                ease: "linear",
              }}
            />

            {/* LIQUID CRYSTAL LIGHT */}
            <motion.div
              className="portrait-light"
              animate={{
                opacity: [0.4, 1, 0.4],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />

            {/* PORTRAIT */}
            <motion.img
              src="hero-image.PNG"
              alt="Muhammad Baarrun bin Jamal"
              initial={{
                opacity: 0,
                y: 30,
                filter: "blur(12px)",
              }}
              animate={{
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
              }}
              transition={{
                delay: 0.7,
                duration: 1.2,
                ease: EASE,
              }}
            />

            <div className="portrait-scanline" />

          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default Hero;