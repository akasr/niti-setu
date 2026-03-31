// src/components/layout/ParticleBackground.jsx
// Renders ambient floating particles in the background.

import React from "react";
import { useParticles } from "../../hooks/useParticles";

export function ParticleBackground() {
  const particles = useParticles(18);

  return (
    <>
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left:    `${p.x}%`,
            top:     `${p.y}%`,
            width:   p.size,
            height:  p.size,
            opacity: p.opacity,
            "--dur":   `${p.dur}s`,
            "--delay": `${p.delay}s`,
          }}
        />
      ))}
    </>
  );
}
