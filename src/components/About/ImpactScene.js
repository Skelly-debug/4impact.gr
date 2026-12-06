"use client";

import { useEffect, useRef } from "react";

// Decorative 3D scene for the about hero: layered "impact" squares in depth
// plus a wireframe cube. The whole stack tilts slightly toward the pointer.
export default function ImpactScene() {
  const tiltRef = useRef(null);

  useEffect(() => {
    const el = tiltRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onMove = (e) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      el.style.setProperty("--ry", `${x * 16}deg`);
      el.style.setProperty("--rx", `${-y * 12}deg`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div className="scene" aria-hidden="true">
      <div className="scene-tilt" ref={tiltRef}>
        <div className="scene-float">
          <div className="scene-plane p1" />
          <div className="scene-plane p2" />
          <div className="scene-plane p3" />
          <div className="scene-plane p4" />
          <div className="scene-cube">
            <i /><i /><i /><i /><i /><i />
          </div>
        </div>
      </div>
    </div>
  );
}
