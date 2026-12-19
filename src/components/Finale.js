import { useCallback, useEffect, useRef, useState } from "react";
import Contact from "./Contact";
import Footer from "./Footer";
import QuantumField from "./QuantumField";
import "./Finale.css";

export default function Finale() {
  const rootRef = useRef(null);
  const signalRef = useRef({ status: "idle" });
  const [near, setNear] = useState(false);

  const onStatus = useCallback((status) => {
    signalRef.current.status = status;
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100% 0px 100% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={rootRef} className="finale">
      <div className="finale-bg">{near && <QuantumField signalRef={signalRef} />}</div>
      <div className="finale-content">
        <Contact onStatus={onStatus} />
        <Footer />
      </div>
    </div>
  );
}