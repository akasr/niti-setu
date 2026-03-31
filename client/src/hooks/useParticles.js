// src/hooks/useParticles.js
// Generates stable ambient background particle data on mount.

import { useState, useEffect } from "react";

export function useParticles(count = 18) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    setParticles(
      Array.from({ length: count }, (_, i) => ({
        id:      i,
        x:       Math.random() * 100,
        y:       Math.random() * 100,
        size:    2 + Math.random() * 3,
        dur:     4 + Math.random() * 6,
        delay:   Math.random() * 4,
        opacity: 0.05 + Math.random() * 0.1,
      }))
    );
  }, [count]);

  return particles;
}
