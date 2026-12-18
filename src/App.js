import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';

import Hero from './components/Hero';
import Header from './components/Header';
import Journey from './components/Journey';
import AnimatedBackground from './AnimatedBackground';
import Skills from './components/Skills';
import Vault from './components/Vault';
import ProjectPage from './components/ProjectPage';
import Achievements from './components/Achievements';
import Contact from './components/Contact';
import Footer from './components/Footer';

import BootScreen from './components/BootScreen';

import './App.css';

const BOOT_KEY = 'nanoverse:booted';

function shouldSkipBoot() {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    if (window.location.hash.startsWith('#/project/')) return true;
    return window.sessionStorage.getItem(BOOT_KEY) === '1';
  } catch {
    return false;
  }
}

function rememberBoot() {
  try {
    window.sessionStorage.setItem(BOOT_KEY, '1');
  } catch {
    return;
  }
}

function App() {
  const [systemReady, setSystemReady] = useState(shouldSkipBoot);

  const finishBoot = useCallback(() => {
    rememberBoot();
    setSystemReady(true);
  }, []);

  useEffect(() => {
    if (systemReady) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') finishBoot();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [systemReady, finishBoot]);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#journey">
        Skip to content
      </a>

      {!systemReady && (
        <>
          <BootScreen onComplete={finishBoot} />
          <button type="button" className="boot-skip" onClick={finishBoot}>
            Skip intro
          </button>
        </>
      )}

      <div
        className={`portfolio-shell ${
          systemReady ? 'portfolio-ready' : ''
        }`}
      >
        <Header />
        <Hero />

        <AnimatedBackground />

        <Journey />
        <Skills />
        <Vault />
        <Achievements />
        <Contact />
        <Footer />
      </div>

      <ProjectPage />
    </MotionConfig>
  );
}

export default App;