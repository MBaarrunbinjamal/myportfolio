import { useCallback, useEffect, useRef, useState } from "react";
import "./BootScreen.css";

const bootLogs = [
  "Establishing quantum communication channels...",
  "Scanning digital architecture...",
  "Acquiring neural data streams...",
  "Synchronizing memory matrices...",
  "Constructing singularity containment field...",
  "Quantum processing velocity increasing...",
  "Event horizon stabilized...",
  "Maximum processing threshold reached...",
  "ALL SYSTEMS OPERATIONAL."
];

const modules = [
  "QUANTUM CORE",
  "NEURAL NETWORK",
  "MEMORY MATRIX",
  "SECURITY PROTOCOL",
  "SINGULARITY ENGINE"
];

export default function BootScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);
  const [phase, setPhase] = useState("loading");
  const [soundEnabled, setSoundEnabled] = useState(false);

  const audioRef = useRef(null);
  const soundRef = useRef(false);
  const completedRef = useRef(false);

  const initializeAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current;

    const AudioContext =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) return null;

    const context = new AudioContext();
    audioRef.current = context;

    return context;
  }, []);

  const playTone = useCallback((frequency, duration, volume = 0.08) => {
    const context = audioRef.current;

    if (!context || !soundRef.current) return;

    if (context.state === "suspended") {
      context.resume();
    }

    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(
      frequency,
      context.currentTime
    );

    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }, []);

  const playCompletionSound = useCallback(() => {
    if (!soundRef.current) return;

    playTone(110, 1.2, 0.18);

    setTimeout(() => playTone(440, 0.8, 0.12), 150);
    setTimeout(() => playTone(880, 1.4, 0.08), 300);
  }, [playTone]);

  const toggleSound = async () => {
    const context = initializeAudio();

    if (!context) return;

    const enabled = !soundEnabled;

    setSoundEnabled(enabled);
    soundRef.current = enabled;

    if (enabled) {
      await context.resume();
      playTone(420, 0.3, 0.1);
    }
  };

  useEffect(() => {
    const startTime = Date.now();
    const duration = 8500;

    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const normalized = Math.min(elapsed / duration, 1);

      // Slow initial acquisition, then accelerate rapidly.
      const accelerated = Math.pow(normalized, 2.15);
      const value = Math.min(
        Math.floor(accelerated * 100),
        100
      );

      setProgress(value);

      const logIndex = Math.min(
        Math.floor(value / 12),
        bootLogs.length - 1
      );

      setLogs(bootLogs.slice(0, logIndex + 1));

      if (value >= 100) {
        clearInterval(timer);
        setPhase("awakening");
      }
    }, 50);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (phase !== "awakening") return;

    playCompletionSound();

    const timer = setTimeout(() => {
      setPhase("message");
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase, playCompletionSound]);

  const enterSystem = () => {
    if (completedRef.current) return;

    completedRef.current = true;
    setPhase("explosion");

    playTone(90, 1.1, 0.2);

    setTimeout(() => {
      onComplete();
    }, 1300);
  };

  const speed = Math.max(0, progress / 100);

  return (
    <div
      className={`boot-screen phase-${phase}`}
      style={{ "--core-speed": speed }}
    >
      <div className="boot-grid" />
      <div className="boot-vignette" />
      <div className="boot-scanline" />

      <header className="boot-topbar">
        <div className="boot-brand">
          <span className="brand-symbol">&lt;/&gt;</span>
          <span>MBJ SYSTEMS</span>
        </div>

        <div className="boot-top-status">
          <span className="live-indicator" />
          QUANTUM ENVIRONMENT
          <span className="boot-version">V.2.6.0</span>
        </div>

        <button
          className="sound-toggle"
          onClick={toggleSound}
          aria-label="Toggle sound effects"
        >
          {soundEnabled ? "◖ SOUND ON" : "◖ SOUND OFF"}
        </button>
      </header>

      {/* LEFT DIAGNOSTICS */}

      <div className="boot-panel boot-panel-left">
        <div className="panel-heading">
          <span>01 / SYSTEM DIAGNOSTICS</span>
          <span className="panel-dot" />
        </div>

        {modules.map((module, index) => (
          <div className="diagnostic-row" key={module}>
            <div className="diagnostic-info">
              <span>{module}</span>
              <span className="diagnostic-value">
                {progress > index * 17 + 10
                  ? "ONLINE"
                  : "WAITING"}
              </span>
            </div>

            <div className="diagnostic-track">
              <div
                className="diagnostic-fill"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(100, progress - index * 17)
                  )}%`
                }}
              />
            </div>
          </div>
        ))}

        <div className="panel-footer">
          NODE STATUS: STABLE
        </div>
      </div>

      {/* RIGHT TELEMETRY */}

      <div className="boot-panel boot-panel-right">
        <div className="panel-heading">
          <span>02 / CORE TELEMETRY</span>
          <span className="panel-dot" />
        </div>

        <div className="telemetry-block">
          <span>PROCESSING VELOCITY</span>
          <strong>{Math.floor(speed * speed * 100)}%</strong>
          <div className="telemetry-bars">
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                className={progress > i * 7 ? "active" : ""}
              />
            ))}
          </div>
        </div>

        <div className="telemetry-block">
          <span>DATA ACQUIRED</span>
          <strong>{(progress * 1.28).toFixed(1)} TB</strong>
        </div>

        <div className="telemetry-block">
          <span>NEURAL CONNECTIONS</span>
          <strong>{Math.floor(progress * 128)}</strong>
        </div>

        <div className="telemetry-block">
          <span>CONTAINMENT FIELD</span>
          <strong className="security-active">
            {progress === 100 ? "MAXIMUM" : "STABILIZING"}
          </strong>
        </div>

        <div className="panel-footer">
          ENCRYPTION: AES-256
        </div>
      </div>

      {/* QUANTUM SINGULARITY */}

      <div className="quantum-stage">

        <div className="data-stream stream-one" />
        <div className="data-stream stream-two" />
        <div className="data-stream stream-three" />
        <div className="data-stream stream-four" />
        <div className="data-stream stream-five" />
        <div className="data-stream stream-six" />

        <div className="quantum-orbit orbit-one" />
        <div className="quantum-orbit orbit-two" />
        <div className="quantum-orbit orbit-three" />

        <div className="accretion-disk">
          <div className="disk-inner" />
        </div>

        <div className="black-hole">
          <div className="event-horizon" />
          <div className="black-hole-center" />
        </div>

        <div className="gravitational-lens" />

        <div className="singularity-label">
          SINGULARITY CORE
        </div>

        <div className="singularity-coordinate">
          X: 0001 / Y: 1010 / Z: 0110
        </div>

        <div className="floating-data data-one">
          DATA_STREAM_01
        </div>

        <div className="floating-data data-two">
          QUANTUM_SYNC
        </div>

        <div className="floating-data data-three">
          0x7F2A
        </div>

        <div className="floating-data data-four">
          NEURAL_ENGINE
        </div>
      </div>

      {/* SYSTEM CONSOLE */}

      <div className="boot-console">
        <div className="console-header">
          <span>SYSTEM CONSOLE</span>
          <span>LIVE INITIALIZATION LOG</span>
        </div>

        <div className="console-logs">
          {logs.slice(-3).map((log, index) => (
            <div key={index}>
              <span className="log-prefix">
                [{String(index + 1).padStart(2, "0")}]
              </span>
              {log}
            </div>
          ))}
        </div>
      </div>

      {/* PROGRESS */}

      <div className="boot-bottom">
        <div className="boot-progress-heading">
          <span>
            {progress === 100
              ? "SINGULARITY STABILIZED"
              : "ACQUIRING QUANTUM DATA"}
          </span>

          <strong>{progress}%</strong>
        </div>

        <div className="boot-progress-track">
          <div
            className="boot-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="boot-bottom-footer">
          <span>MBJ // ADVANCED DIGITAL ARCHITECTURE</span>
          <span>PROCESSING: {progress === 100 ? "COMPLETE" : "ACTIVE"}</span>
        </div>
      </div>

      {/* AWAKENING MESSAGE */}

      {phase === "message" && (
        <div className="awakening-message">
          <div className="message-eyebrow">
            QUANTUM INITIALIZATION COMPLETE
          </div>

          <div className="message-line" />

          <h1>
            THE SYSTEM
            <span>IS AWAKE.</span>
          </h1>

          <p>
            Neural architecture synchronized.
            <br />
            Digital environment successfully established.
          </p>

          <div className="message-signature">
            WELCOME TO THE DIGITAL REALM
          </div>

          <button
            className="boot-enter"
            onClick={enterSystem}
          >
            ENTER THE SYSTEM
            <span>↗</span>
          </button>
        </div>
      )}

      {/* EXPLOSION TRANSITION */}

      {phase === "explosion" && (
        <div className="quantum-explosion">
          <div className="explosion-ring" />
          <div className="explosion-flash" />
        </div>
      )}
    </div>
  );
}