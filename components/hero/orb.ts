/** Same proportions as the logo: orbit 14.6 × 4.4 around a sphere of radius 9, tilted 24°. */
const ORBIT = 14.6 / 9;
const FLAT = 4.4 / 14.6;
const TILT = (-24 * Math.PI) / 180;
const COUNT = 130;

/** Canvas colours as "r,g,b", one set per mode */
export const PALETTES = {
  dark: { star: "242,241,248", line: "165,180,252", point: "155,140,255", label: "139,141,163", glow: 0.3, near: "#8f7bff", far: "#6a4fe0" },
  light: { star: "38,28,104", line: "91,63,224", point: "118,87,246", label: "79,82,104", glow: 0.16, near: "#7657f6", far: "#a898f5" },
};

type P = { x: number; y: number; z: number };

/** The logo as a constellation: a turning sphere of joined stars, its orbit, and the violet point travelling round it. */
export function createOrb() {
  // Evenly spread points on a sphere, each joined to its nearest neighbours
  const pts: P[] = Array.from({ length: COUNT }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / COUNT;
    const ring = Math.sqrt(1 - y * y);
    const a = i * 2.399963;
    return { x: Math.cos(a) * ring, y, z: Math.sin(a) * ring };
  });
  const links: [number, number][] = [];
  pts.forEach((p, i) => {
    pts
      .map((q, j) => ({ j, d: (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.z - q.z) ** 2 }))
      .sort((a, b) => a.d - b.d)
      .slice(1, 5)
      .forEach(({ j }) => {
        if (i < j) links.push([i, j]);
      });
  });
  const cosT = Math.cos(TILT);
  const sinT = Math.sin(TILT);

  return (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, t: number, ink: (typeof PALETTES)["dark"]) => {
    const place = (x: number, y: number) => [cx + (x * cosT - y * sinT) * r, cy + (x * sinT + y * cosT) * r] as const;

    const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.1);
    glow.addColorStop(0, `rgba(118,87,246,${ink.glow})`);
    glow.addColorStop(1, "rgba(118,87,246,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(cx - r * 2.1, cy - r * 2.1, r * 4.2, r * 4.2);

    // The far half of the orbit is drawn first and fainter, the near half last
    const orbit = (from: number, alpha: number, width: number) => {
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const a = from + (i / 60) * Math.PI;
        const [x, y] = place(Math.cos(a) * ORBIT, Math.sin(a) * ORBIT * FLAT);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = `rgba(${ink.star},${alpha})`;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    const angle = t * 0.00035;
    const [px, py] = place(Math.cos(angle) * ORBIT, Math.sin(angle) * ORBIT * FLAT);
    const near = Math.sin(angle) >= 0;
    const point = () => {
      const s = Math.max(3.5, r * 0.055) * (near ? 1 : 0.75);
      const g = ctx.createRadialGradient(px, py, 0, px, py, s * 5);
      g.addColorStop(0, "rgba(118,87,246,0.75)");
      g.addColorStop(1, "rgba(118,87,246,0)");
      ctx.fillStyle = g;
      ctx.fillRect(px - s * 5, py - s * 5, s * 10, s * 10);
      ctx.beginPath();
      ctx.arc(px, py, s, 0, Math.PI * 2);
      ctx.fillStyle = near ? ink.near : ink.far;
      ctx.fill();
    };

    orbit(Math.PI, 0.28, 1);
    if (!near) point();

    const c = Math.cos(t * 0.00016);
    const s = Math.sin(t * 0.00016);
    const flat = pts.map((p) => {
      const [x, y] = place(p.x * c + p.z * s, p.y);
      return { x, y, z: -p.x * s + p.z * c };
    });
    ctx.lineWidth = 0.8;
    for (const [a, b] of links) {
      const depth = (flat[a].z + flat[b].z + 2) / 4;
      ctx.strokeStyle = `rgba(${ink.line},${(0.05 + depth * depth * 0.5).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(flat[a].x, flat[a].y);
      ctx.lineTo(flat[b].x, flat[b].y);
      ctx.stroke();
    }
    for (const p of flat) {
      const depth = (p.z + 1) / 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 0.6 + depth * 1.3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ink.star},${(0.12 + depth * 0.83).toFixed(3)})`;
      ctx.fill();
    }

    orbit(0, 0.85, 1.5);
    if (near) point();
  };
}
