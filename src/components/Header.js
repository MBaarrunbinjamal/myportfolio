import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './Header.css';

function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const navItems = ['Home', 'About', 'Skills', 'Projects', 'Achievements'];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 30);

      const sections = ['home', 'about', 'skills', 'projects', 'achievements'];

      const current = sections.find(id => {
        const el = document.getElementById(id);
        if (!el) return false;

        const rect = el.getBoundingClientRect();
        return rect.top <= 100 && rect.bottom >= 100;
      });

      if (current) setActiveSection(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const closeOnEscape = event => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    window.addEventListener('keydown', closeOnEscape);

    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  const panelVariants = {
    hidden: {
      scaleX: 0,
      scaleY: 0.12,
      opacity: 0,
      rotateX: -35,
      y: -30,
    },
    visible: {
      scaleX: 1,
      scaleY: 1,
      opacity: 1,
      rotateX: 0,
      y: 0,
      transition: {
        duration: 1.1,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  const contentVariants = {
    hidden: {
      opacity: 0,
      y: 12,
      filter: 'blur(8px)',
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: 0.55,
        ease: 'easeOut',
      },
    },
  };

  return (
    <motion.header
      className={`header-container ${scrolled ? 'scrolled' : ''}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="menu-backdrop"
            onClick={() => setIsOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>

      <div className="header-perspective">

        {/* HOLOGRAPHIC NAVBAR PANEL */}

        <motion.div
          className="header-border-box"
          variants={panelVariants}
          initial="hidden"
          animate="visible"
        >

          {/* Animated energy border */}
          <div className="holo-energy-border" />

          {/* Holographic glass */}
          <div className="header-content">

            {/* Scanning effects */}
            <div className="holo-scanline" />
            <div className="holo-surface-glow" />

            {/* Corner indicators */}
            <div className="holo-corner corner-tl" />
            <div className="holo-corner corner-tr" />
            <div className="holo-corner corner-bl" />
            <div className="holo-corner corner-br" />

            {/* LOGO */}

            <motion.div
              className="logo"
              variants={contentVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.45 }}
              whileHover={{
                scale: 1.08,
                rotateY: 8,
              }}
            >
              <span className="logo-bracket">&lt;</span>
              <span className="logo-text">MBJ</span>
              <span className="logo-bracket">/&gt;</span>
              <span className="logo-status" />
            </motion.div>

            {/* DESKTOP NAVIGATION */}

            <nav className="nav-desktop">
              <ul>
                {navItems.map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{
                      opacity: 0,
                      y: 15,
                      filter: 'blur(6px)',
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      filter: 'blur(0px)',
                    }}
                    transition={{
                      delay: 0.55 + i * 0.1,
                      duration: 0.5,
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
                        scale: 1.06,
                        rotateX: 8,
                      }}
                      whileTap={{ scale: 0.95 }}
                      transition={{
                        type: 'spring',
                        stiffness: 350,
                        damping: 15,
                      }}
                    >
                      <span className="nav-label">{item}</span>
                      <span className="nav-dot" />
                      <span className="nav-hover-glow" />
                    </motion.a>
                  </motion.li>
                ))}
              </ul>
            </nav>

            {/* RIGHT SIDE */}

            <div className="header-right">

              <motion.a
                href="#contact"
                className="btn-contact"
                initial={{ opacity: 0, scale: 0.8, filter: 'blur(5px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{
                  delay: 1.05,
                  duration: 0.5,
                }}
                whileHover={{
                  y: -3,
                  scale: 1.05,
                }}
                whileTap={{ scale: 0.95 }}
              >
                <span>Contact Me</span>
                <span className="contact-arrow">↗</span>
              </motion.a>

              {/* MOBILE MENU BUTTON */}

              <motion.button
                className={`menu-trigger ${isOpen ? 'active' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle menu"
                aria-expanded={isOpen}
                whileTap={{ scale: 0.9 }}
              >
                <motion.span
                  animate={
                    isOpen
                      ? { rotate: 45, y: 7 }
                      : { rotate: 0, y: 0 }
                  }
                />

                <motion.span
                  animate={
                    isOpen
                      ? { opacity: 0, scaleX: 0 }
                      : { opacity: 1, scaleX: 1 }
                  }
                />

                <motion.span
                  animate={
                    isOpen
                      ? { rotate: -45, y: -7 }
                      : { rotate: 0, y: 0 }
                  }
                />
              </motion.button>

            </div>

          </div>

          {/* Bottom holographic data indicator */}
          <div className="holo-bottom-line">
            <span />
          </div>

        </motion.div>
      </div>

      {/* MOBILE HOLOGRAPHIC MENU */}

      <AnimatePresence>
        {isOpen && (
          <motion.nav
            className="nav-mobile"
            initial={{
              opacity: 0,
              scale: 0.7,
              scaleY: 0.1,
              rotateX: -25,
              filter: 'blur(12px)',
            }}
            animate={{
              opacity: 1,
              scale: 1,
              scaleY: 1,
              rotateX: 0,
              filter: 'blur(0px)',
            }}
            exit={{
              opacity: 0,
              scale: 0.8,
              scaleY: 0.1,
              rotateX: 20,
              filter: 'blur(10px)',
            }}
            transition={{
              duration: 0.45,
              ease: [0.16, 1, 0.3, 1],
            }}
          >

            <div className="mobile-holo-header">
              <span>HOLOGRAPHIC INTERFACE</span>
              <span className="mobile-status">● ONLINE</span>
            </div>

            <ul>
              {navItems.map((item, i) => (
                <motion.li
                  key={item}
                  initial={{ opacity: 0, x: 25 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.12 + i * 0.08,
                    duration: 0.35,
                  }}
                >
                  <motion.a
                    href={`#${item.toLowerCase()}`}
                    className={
                      activeSection === item.toLowerCase()
                        ? 'active'
                        : ''
                    }
                    onClick={() => setIsOpen(false)}
                    whileHover={{ x: 8 }}
                  >
                    <span className="mobile-nav-number">
                      0{i + 1}
                    </span>

                    <span>{item}</span>

                    <span className="mobile-nav-arrow">↗</span>
                  </motion.a>
                </motion.li>
              ))}
            </ul>

            <motion.a
              href="#contact"
              className="btn-contact-mobile"
              onClick={() => setIsOpen(false)}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
            >
              INITIALIZE CONTACT ↗
            </motion.a>

            <div className="mobile-holo-footer">
              SYSTEM NAVIGATION // MBJ INTERFACE
            </div>

          </motion.nav>
        )}
      </AnimatePresence>

    </motion.header>
  );
}

export default Header;