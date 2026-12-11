import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './Header.css';

const navItems = [
  'Home',
  'About',
  'Skills',
  'Projects',
  'Achievements'
];

// Deterministic particle positions
const particles = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  x: ((i * 47) % 100),
  y: ((i * 31) % 100),
  dx: ((i * 17) % 180) - 90,
  dy: ((i * 29) % 130) - 65,
  delay: (i % 12) * 0.025,
  size: 1 + (i % 3)
}));

const screenVariants = {
  hidden: {
    opacity: 0,
    scaleX: 0.015,
    scaleY: 0.025,
    rotateY: 45,
    rotateX: -15,
    filter: 'blur(15px)'
  },

  visible: {
    opacity: 1,
    scaleX: 1,
    scaleY: 1,
    rotateY: 0,
    rotateX: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 1.5,
      ease: [0.16, 1, 0.3, 1]
    }
  }
};

const renderVariants = {
  hidden: {
    opacity: 0,
    y: 14,
    filter: 'blur(8px)'
  },

  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.55,
      ease: 'easeOut'
    }
  }
};

function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 30);

      const sections = [
        'home',
        'about',
        'skills',
        'projects',
        'achievements'
      ];

      const current = sections.find(id => {
        const el = document.getElementById(id);
        if (!el) return false;

        const rect = el.getBoundingClientRect();
        return rect.top <= 100 && rect.bottom >= 100;
      });

      if (current) setActiveSection(current);
    };

    window.addEventListener('scroll', onScroll, {
      passive: true
    });

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = e => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    window.addEventListener('keydown', handleEscape);

    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const handlePointerMove = e => {
    if (window.innerWidth <= 768) return;

    const rect = e.currentTarget.getBoundingClientRect();

    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    setTilt({
      x: (0.5 - y) * 5,
      y: (x - 0.5) * 7
    });
  };

  const resetTilt = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <motion.header
      className={`header-container ${scrolled ? 'scrolled' : ''}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >

      {/* INITIAL PARTICLE DISINTEGRATION / RECONSTRUCTION */}

      <div className="nano-particle-field">
        {particles.map(particle => (
          <motion.span
            key={particle.id}
            className="nano-particle"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: particle.size,
              height: particle.size
            }}
            initial={{
              opacity: 0,
              x: 0,
              y: 0,
              scale: 0
            }}
            animate={{
              opacity: [0, 1, 0.8, 0],
              x: [particle.dx, 0, -particle.dx * 0.3],
              y: [particle.dy, 0, -particle.dy * 0.3],
              scale: [0, 1.8, 1, 0]
            }}
            transition={{
              duration: 1.9,
              delay: particle.delay,
              ease: 'easeInOut'
            }}
          />
        ))}
      </div>

      {/* HOLOGRAPHIC SCREEN */}

      <div className="nano-perspective">

        <motion.div
          className="nano-screen"
          variants={screenVariants}
          initial="hidden"
          animate="visible"
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
          style={{
            rotateX: tilt.x,
            rotateY: tilt.y
          }}
        >

          {/* SCREEN FRAME */}

          <div className="nano-frame">

            {/* LIQUID CRYSTAL SURFACE */}

            <div className="crystal-surface" />

            <div className="crystal-refraction" />

            <div className="crystal-noise" />

            {/* SCANNING SYSTEM */}

            <div className="crystal-scan" />

            <div className="crystal-scan-horizontal" />

            {/* CIRCUIT ARCHITECTURE */}

            <div className="nano-circuit circuit-top">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>

            <div className="nano-circuit circuit-bottom">
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>

            {/* CORNER CHIP MODULES */}

            <div className="nano-corner nano-tl" />
            <div className="nano-corner nano-tr" />
            <div className="nano-corner nano-bl" />
            <div className="nano-corner nano-br" />

            {/* TOP TECHNICAL LABEL */}

            <motion.div
              className="nano-system-label"
              variants={renderVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.9 }}
            >
              <span className="system-indicator" />
              MBJ // NEURAL INTERFACE
              <span className="system-version">V.03.26</span>
            </motion.div>

            {/* MAIN NAVIGATION */}

            <div className="nano-content">

              {/* LOGO */}

              <motion.a
                href="#home"
                className="nano-logo"
                variants={renderVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: 1.05 }}
              >
                <span className="logo-angle">&lt;</span>
                <span className="logo-name">MBJ</span>
                <span className="logo-angle">/&gt;</span>
                <span className="logo-core" />
              </motion.a>

              {/* DESKTOP LINKS */}

              <nav className="nav-desktop">
                <ul>
                  {navItems.map((item, i) => (
                    <motion.li
                      key={item}
                      initial={{
                        opacity: 0,
                        y: 12,
                        filter: 'blur(6px)'
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        filter: 'blur(0px)'
                      }}
                      transition={{
                        delay: 1.15 + i * 0.11,
                        duration: 0.5
                      }}
                    >
                      <motion.a
                        href={`#${item.toLowerCase()}`}
                        className={
                          activeSection === item.toLowerCase()
                            ? 'active'
                            : ''
                        }
                        whileHover={{
                          y: -4,
                          scale: 1.08,
                          z: 15
                        }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {item}

                        <span className="nav-crystal-line" />
                        <span className="nav-crystal-dot" />
                      </motion.a>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              {/* CONTACT */}

              <motion.a
                href="#contact"
                className="nano-contact"
                variants={renderVariants}
                initial="hidden"
                animate="visible"
                transition={{ delay: 1.8 }}
                whileHover={{
                  scale: 1.06,
                  y: -3
                }}
                whileTap={{ scale: 0.95 }}
              >
                <span>CONNECT</span>
                <span className="contact-symbol">↗</span>
              </motion.a>

              {/* MOBILE BUTTON */}

              <button
                className={`nano-menu-trigger ${isOpen ? 'active' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle navigation"
                aria-expanded={isOpen}
              >
                <span />
                <span />
                <span />
              </button>

            </div>

            {/* BOTTOM DATA BAR */}

            <motion.div
              className="nano-data-bar"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{
                delay: 1.5,
                duration: 0.8
              }}
            >
              <span className="data-left">
                SYSTEM STATUS: ONLINE
              </span>

              <span className="data-center">
                QUANTUM DISPLAY ACTIVE
              </span>

              <span className="data-right">
                100% RENDERED
              </span>
            </motion.div>

          </div>

          {/* EXTERNAL ENERGY OUTLINE */}

          <div className="nano-outer-glow" />

        </motion.div>

      </div>

      {/* MOBILE NAVIGATION */}

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="nano-mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />

            <motion.nav
              className="nano-mobile-menu"
              initial={{
                opacity: 0,
                scale: 0.7,
                scaleY: 0.1,
                rotateX: -30
              }}
              animate={{
                opacity: 1,
                scale: 1,
                scaleY: 1,
                rotateX: 0
              }}
              exit={{
                opacity: 0,
                scale: 0.7,
                scaleY: 0.1,
                rotateX: 25
              }}
              transition={{
                duration: 0.45,
                ease: [0.16, 1, 0.3, 1]
              }}
            >

              <div className="mobile-system-heading">
                <span>NEURAL NAVIGATION</span>
                <span>● ONLINE</span>
              </div>

              {navItems.map((item, i) => (
                <motion.a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className={
                    activeSection === item.toLowerCase()
                      ? 'active'
                      : ''
                  }
                  onClick={() => setIsOpen(false)}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.07 }}
                >
                  <span>0{i + 1}</span>
                  {item}
                  <span className="mobile-arrow">↗</span>
                </motion.a>
              ))}

              <motion.a
                href="#contact"
                className="mobile-connect"
                onClick={() => setIsOpen(false)}
              >
                ESTABLISH CONNECTION ↗
              </motion.a>

            </motion.nav>
          </>
        )}
      </AnimatePresence>

    </motion.header>
  );
}

export default Header;