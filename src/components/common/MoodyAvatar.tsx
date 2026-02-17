"use client";

interface Props {
  size?: "sm" | "md" | "lg" | "xl";
  animate?: boolean;
  className?: string;
}

const SIZES = {
  sm: 28,
  md: 40,
  lg: 64,
  xl: 88,
};

const PARTICLES = 180;
const LAP = 3; // seconds

export default function MoodyAvatar({ size = "md", animate = true, className = "" }: Props) {
  const px = SIZES[size];
  const r = px * 0.7;
  // dot: 180개 간격(2πr/180)보다 크면 끊김 없음, 100 기준 대비 얇게
  const dot = ((2 * Math.PI * r) / 180) * 1.3;
  const glow = Math.max(1.5, px * 0.06);

  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      style={{ width: px, height: px }}
    >
      <div style={{ position: "relative", perspective: 200 }}>
        {Array.from({ length: PARTICLES }, (_, i) => {
          const idx = i + 1;
          const angle = (idx / PARTICLES) * 360;
          const delay = idx * (LAP / (PARTICLES - 2));

          return (
            <span
              key={i}
              style={{
                display: "block",
                position: "absolute",
                transform: `rotate(${angle}deg) translate3d(${r}px, 0, 0)`,
              }}
            >
              <span
                style={{
                  display: "block",
                  width: dot,
                  height: dot,
                  borderRadius: dot,
                  background: "var(--color-pink)",
                  boxShadow: `0 0 ${glow}px var(--color-pink)`,
                  animation: animate
                    ? `moody-spin ${LAP}s ease-in-out ${delay}s infinite`
                    : "none",
                }}
              />
            </span>
          );
        })}
      </div>
    </div>
  );
}
