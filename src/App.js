import { useState } from 'react';

import Hero from './components/Hero';
import Header from './components/Header';
import About from './components/About';
import AnimatedBackground from './AnimatedBackground';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Achievements from './components/Achievements';
import Contact from './components/Contact';
import Footer from './components/Footer';

import BootScreen from './components/BootScreen';

import './App.css';

function App() {
  const [systemReady, setSystemReady] = useState(false);

  return (
    <>
      {!systemReady && (
        <BootScreen
          onComplete={() => setSystemReady(true)}
        />
      )}

      <div
        className={`portfolio-shell ${
          systemReady ? 'portfolio-ready' : ''
        }`}
      >
        <Hero>
          <Header />
        </Hero>

        <AnimatedBackground />

        <About />
        <Skills />
        <Projects />
        <Achievements />
        <Contact />
        <Footer />
      </div>
    </>
  );
}

export default App;