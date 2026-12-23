export interface SparkPoint {
  index: number;
  value: number;
  /** Horizontal position, 0 to 100. */
  x: number;
  /** Vertical position, 0 (top) to 100 (bottom). */
  y: number;
}

export interface Sparkline {
  area: string;
  line: string;
  points: SparkPoint[];
}

const TOP = 10;
const BOTTOM = 76;
const round = (value: number) => Math.round(value * 1000) / 1000;

/** Monotone cubic interpolation, so the curve never overshoots a data point. */
function curve(points: SparkPoint[]): string {
  const [first] = points;

  if (!first) return "";
  // A lone observation still needs a mark; round line caps turn this into a dot.
  if (points.length === 1) return `M${round(first.x)},${round(first.y)}h0.001`;

  const slopes: number[] = [];

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]!;
    const b = points[i + 1]!;

    slopes.push((b.y - a.y) / (b.x - a.x));
  }

  const tangents = points.map((_, i) => {
    const before = slopes[i - 1];
    const after = slopes[i];

    if (before === undefined) return after!;
    if (after === undefined) return before;
    if (before * after <= 0) return 0;

    return (2 * before * after) / (before + after);
  });

  let path = `M${round(first.x)},${round(first.y)}`;

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]!;
    const b = points[i + 1]!;
    const third = (b.x - a.x) / 3;

    path += `C${round(a.x + third)},${round(a.y + third * tangents[i]!)} ${round(b.x - third)},${round(b.y - third * tangents[i + 1]!)} ${round(b.x)},${round(b.y)}`;
  }

  return path;
}

/** Turns values into SVG paths in a 100 by 100 box. `null` splits the line unless `connectNulls`. */
export function buildSparkline(
  values: readonly (number | null | undefined)[],
  {baseValue, connectNulls = false}: {baseValue?: number; connectNulls?: boolean} = {},
): Sparkline {
  const known = values.filter((value): value is number => Number.isFinite(value));

  if (known.length === 0) return {area: "", line: "", points: []};

  const min = Math.min(...known, ...(baseValue === undefined ? [] : [baseValue]));
  const max = Math.max(...known, ...(baseValue === undefined ? [] : [baseValue]));
  const range = max - min;
  const floor = baseValue === undefined ? 100 : BOTTOM - ((baseValue - min) / (range || 1)) * (BOTTOM - TOP);
  const runs: SparkPoint[][] = [[]];

  values.forEach((value, index) => {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      if (!connectNulls && runs.at(-1)!.length > 0) runs.push([]);

      return;
    }

    runs.at(-1)!.push({
      index,
      value,
      x: values.length === 1 ? 50 : (index / (values.length - 1)) * 100,
      // A flat series sits in the middle instead of on the floor.
      y: range === 0 ? (TOP + BOTTOM) / 2 : BOTTOM - ((value - min) / range) * (BOTTOM - TOP),
    });
  });

  const drawn = runs.filter((run) => run.length > 0);
  const lines = drawn.map(curve);

  return {
    area: drawn
      .map((run, i) =>
        run.length < 2
          ? ""
          : `${lines[i]}L${round(run.at(-1)!.x)},${round(floor)}L${round(run[0]!.x)},${round(floor)}Z`,
      )
      .join(""),
    line: lines.join(""),
    points: drawn.flat(),
  };
}
