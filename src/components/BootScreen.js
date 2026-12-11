import { useEffect, useState } from "react";
import "./BootScreen.css";

const bootLogs = [
  "Initializing quantum architecture...",
  "Establishing neural connections...",
  "Loading cognitive processing modules...",
  "Synchronizing memory architecture...",
  "Verifying security protocols...",
  "Rendering holographic interface...",
  "Quantum core synchronization complete.",
  "All systems operational."
];

const systemModules = [
  "QUANTUM CORE",
  "NEURAL NETWORK",
  "MEMORY MATRIX",
  "SECURITY PROTOCOL",
  "INTERFACE ENGINE"
];

export default function BootScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const startTime = Date.now();
    const duration = 6200;

    const progressTimer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const value = Math.min(
        Math.floor((elapsed / duration) * 100),
        100
      );

      setProgress(value);

      const logIndex = Math.min(
        Math.floor(value / 13),
        bootLogs.length - 1
      );

      setLogs(bootLogs.slice(0, logIndex + 1));

      if (value >= 100) {
        clearInterval(progressTimer);
        setFinished(true);
      }
    }, 60);

    return () => clearInterval(progressTimer);
  }, []);

  useEffect(() => {
    if (!finished) return;

    const timer = setTimeout(() => {
      onComplete();
    }, 1100);

    return () => clearTimeout(timer);
  }, [finished, onComplete]);

  return (
    <div className={`boot-screen ${finished ? "boot-exit" : ""}`}>

      <div className="boot-grid" />
      <div className="boot-scanline" />
      <div className="boot-vignette" />

      {/* TOP HEADER */}

      <div className="boot-topbar">
        <div className="boot-brand">
          <span className="brand-symbol">&lt;/&gt;</span>
          <span>MBJ SYSTEMS</span>
        </div>

        <div className="boot-top-status">
          <span className="live-indicator" />
          QUANTUM ENVIRONMENT
          <span className="boot-version">V.2.6.0</span>
        </div>
      </div>

      {/* LEFT PANEL */}

      <div className="boot-panel boot-panel-left">

        <div className="panel-heading">
          <span>01 / SYSTEM DIAGNOSTICS</span>
          <span className="panel-dot" />
        </div>

        {systemModules.map((module, index) => (
          <div className="diagnostic-row" key={module}>
            <div className="diagnostic-info">
              <span>{module}</span>
              <span className="diagnostic-value">
                {progress > index * 17 + 10 ? "ONLINE" : "WAITING"}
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

      {/* CENTER QUANTUM CORE */}

      <div className="quantum-stage">

        <div className="core-coordinate coordinate-top">
          Q-CORE / 001
        </div>

        <div className="quantum-orbit orbit-one">
          <span />
        </div>

        <div className="quantum-orbit orbit-two">
          <span />
        </div>

        <div className="quantum-orbit orbit-three">
          <span />
        </div>

        <div className="quantum-orbit orbit-four">
          <span />
        </div>

        <div className="quantum-core">

          <div className="core-inner">
            <div className="core-light" />
            <div className="core-crosshair" />
            <div className="core-center">
              <span>Q</span>
            </div>
          </div>

        </div>

        <div className="core-ring" />
        <div className="core-energy" />

        <div className="core-coordinate coordinate-bottom">
          NEURAL ENGINE ACTIVE
        </div>

        <div className="floating-data data-one">101101</div>
        <div className="floating-data data-two">0x7F2A</div>
        <div className="floating-data data-three">QUANTUM_SYNC</div>
        <div className="floating-data data-four">AI_CORE_01</div>

      </div>

      {/* RIGHT PANEL */}

      <div className="boot-panel boot-panel-right">

        <div className="panel-heading">
          <span>02 / CORE TELEMETRY</span>
          <span className="panel-dot" />
        </div>

        <div className="telemetry-block">
          <span>PROCESSING POWER</span>
          <strong>{Math.min(progress + 8, 100)}%</strong>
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
          <span>NEURAL CONNECTIONS</span>
          <strong>{Math.floor(progress * 12.8)}</strong>
        </div>

        <div className="telemetry-block">
          <span>MEMORY MATRIX</span>
          <strong>{(progress * 0.64).toFixed(1)} GB</strong>
        </div>

        <div className="telemetry-block">
          <span>SECURITY STATUS</span>
          <strong className="security-active">ENCRYPTED</strong>
        </div>

        <div className="panel-footer">
          ENCRYPTION: AES-256
        </div>

      </div>

      {/* BOTTOM SYSTEM CONSOLE */}

      <div className="boot-console">

        <div className="console-header">
          <span> SYSTEM CONSOLE</span>
          <span> INITIALIZATION LOG</span>
        </div>

        <div className="console-logs">
          {logs.slice(-3).map((log, index) => (
            <div key={index}>
              <span className="log-prefix">[{String(index + 1).padStart(2, "0")}]</span>
              {log}
            </div>
          ))}
        </div>

      </div>

      {/* BOTTOM PROGRESS */}

      <div className="boot-bottom">

        <div className="boot-progress-heading">
          <span>
            {finished ? "SYSTEM INITIALIZED" : "INITIALIZING QUANTUM SYSTEM"}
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

          <span>
            {finished ? "READY TO ENTER" : "PLEASE WAIT..."}
          </span>
        </div>

      </div>

      {finished && (
        <button
          className="boot-enter"
          onClick={onComplete}
        >
          ENTER SYSTEM
          <span>↗</span>
        </button>
      )}

    </div>
  );
}