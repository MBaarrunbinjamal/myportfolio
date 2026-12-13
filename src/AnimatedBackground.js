import "./AnimatedBackground.css";

export default function AnimatedBackground() {
  return (
    <div className="bg-wrapper" aria-hidden="true">
      <div className="bg-grid-mask">
        <div className="bg-grid" />
      </div>
      <div className="bg-vignette" />
    </div>
  );
}