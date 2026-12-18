import { useRef } from 'react';
import './OrbitMark.css';

export default function OrbitMark({ compact = false }) {
  const ref = useRef(null);
  const tilt = (event) => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    ref.current?.style.setProperty('--orbit-x', `${-y * 24}deg`);
    ref.current?.style.setProperty('--orbit-y', `${x * 24}deg`);
  };
  const reset = () => {
    ref.current?.style.removeProperty('--orbit-x');
    ref.current?.style.removeProperty('--orbit-y');
  };
  return (
    <div className={`orbit-mark ${compact ? 'orbit-mark-small' : ''}`} ref={ref}
      onPointerMove={tilt} onPointerLeave={reset} aria-hidden="true">
      <div className="orbit-stage">
        <div className="orbit-ring orbit-ring-a" />
        <div className="orbit-ring orbit-ring-b" />
        <div className="orbit-ring orbit-ring-c" />
        <div className="orbit-core">
          <i className="orbit-face orbit-front" /><i className="orbit-face orbit-back" />
          <i className="orbit-face orbit-left" /><i className="orbit-face orbit-right" />
          <i className="orbit-face orbit-top" /><i className="orbit-face orbit-bottom" />
        </div>
      </div>
    </div>
  );
}
