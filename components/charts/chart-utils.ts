export type Point = readonly [number, number];

export const smoothPath = (points: Point[]) => {
  if (!points.length) return "";
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const cx = (x0 + x1) / 2;
    d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  return d;
};

export const niceMax = (value: number) => {
  if (value <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil((value * 1.08) / step) * step;
};

export const compact = (value: number) =>
  value >= 1_000_000
    ? `${Math.round(value / 100_000) / 10}m`
    : value >= 1000
      ? `${Math.round(value / 100) / 10}k`
      : String(value);
