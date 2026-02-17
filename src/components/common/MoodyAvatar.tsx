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

// 3색 원형 그라디언트: Rose → Pink → Serenity → Rose
const GRADIENT_STOPS = [
  [247, 202, 201], // #F7CAC9 Rose
  [201, 114, 130], // #c97282 Pink
  [146, 168, 209], // #92A8D1 Serenity
];

function lerp(a: number, b: number, t: number) {
  return Math.round(a + (b - a) * t);
}

function getGradientColor(t: number): string {
  const n = GRADIENT_STOPS.length;
  const seg = t * n;
  const i = Math.floor(seg) % n;
  const next = (i + 1) % n;
  const local = seg - Math.floor(seg);
  const [r, g, b] = GRADIENT_STOPS[i].map((c, ci) => lerp(c, GRADIENT_STOPS[next][ci], local));
  return `rgb(${r},${g},${b})`;
}

export default function MoodyAvatar({ size = "md", animate = true, className = "" }: Props) {
  const px = SIZES[size];
  const r = px * 0.7;
  const dot = ((2 * Math.PI * r) / 180) * 2.6;
  const glow = Math.max(1, px * 0.035);

  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      style={{ width: 2 * r + dot, height: 2 * r + dot }}
    >
      <div style={{ position: "relative", perspective: 200 }}>
        {Array.from({ length: PARTICLES }, (_, i) => {
          const idx = i + 1;
          const angle = (idx / PARTICLES) * 360;
          const delay = idx * (LAP / (PARTICLES - 2));
          const color = getGradientColor(((i + 45) % PARTICLES) / PARTICLES);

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
                  background: color,
                  boxShadow: `0 0 ${glow}px ${color}`,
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
