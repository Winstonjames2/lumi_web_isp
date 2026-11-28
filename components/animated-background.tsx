"use client";

import { useMemo } from "react";

type AnimatedBackgroundProps = {
  variant?: "default" | "hero" | "subtle";
  className?: string;
};

function seededValue(index: number, salt: number) {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

export function AnimatedBackground({
  variant = "default",
  className = "",
}: AnimatedBackgroundProps) {
  const particles = useMemo(() => {
    const count = variant === "hero" ? 36 : variant === "subtle" ? 16 : 24;
    const variantSeed = variant === "hero" ? 3 : variant === "subtle" ? 7 : 11;
    const colors = [
      "rgba(255, 58, 58, 0.35)",
      "rgba(111, 45, 243, 0.3)",
      "rgba(255, 66, 168, 0.25)",
      "rgba(255, 84, 54, 0.3)",
      "rgba(255, 58, 58, 0.2)",
      "rgba(111, 45, 243, 0.18)",
    ];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      size: 15 + seededValue(i, variantSeed) * 8,
      left: seededValue(i, variantSeed + 1) * 100,
      bottom: -(seededValue(i, variantSeed + 2) * 20),
      duration: 10 + seededValue(i, variantSeed + 3) * 20,
      delay: seededValue(i, variantSeed + 1),
      color: colors[i % colors.length],
    }));
  }, [variant]);

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {/* Gradient orbs */}
      <div className="floating-orb floating-orb-1" />
      <div className="floating-orb floating-orb-2" />
      {variant === "hero" && <div className="floating-orb floating-orb-3" />}

      {/* Floating particles */}
      {particles.map((p) => (
        <span
          key={p.id}
          className="particle"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.left}%`,
            bottom: `${p.bottom}%`,
            background: p.color,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
