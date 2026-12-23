import type {CSSProperties, ReactNode} from "react";

const vars = (values: Record<string, string | number>) => values as CSSProperties;
const range = (length: number) => Array.from({length}, (_, index) => index);
const fixed = (value: number) => Number(value.toFixed(2));

/** Walks `count` evenly spaced points along a closed polygon. */
function alongPolygon(corners: [number, number][], count: number): [number, number][] {
  const edges = corners.map((corner, i) => {
    const next = corners[(i + 1) % corners.length]!;

    return {corner, length: Math.hypot(next[0] - corner[0], next[1] - corner[1]), next};
  });
  const perimeter = edges.reduce((sum, edge) => sum + edge.length, 0);

  return range(count).map((i) => {
    let distance = (i / count) * perimeter;

    for (const {corner, length, next} of edges) {
      if (distance <= length) {
        const t = distance / length;

        return [corner[0] + (next[0] - corner[0]) * t, corner[1] + (next[1] - corner[1]) * t];
      }
      distance -= length;
    }

    return corners[0]!;
  });
}

const MORPH_DOTS = 24;
const circle = range(MORPH_DOTS).map((i): [number, number] => {
  const angle = (i / MORPH_DOTS) * Math.PI * 2 - Math.PI / 2;

  return [12 + Math.cos(angle) * 8.5, 12 + Math.sin(angle) * 8.5];
});
const triangle = alongPolygon([[12, 3.5], [21, 19.5], [3, 19.5]], MORPH_DOTS);
const square = alongPolygon([[12, 4], [20, 4], [20, 20], [4, 20], [4, 4]], MORPH_DOTS);

const STAR = "M0-6C.7-1.6 1.6-.7 6 0C1.6.7.7 1.6 0 6C-.7 1.6-1.6.7-6 0C-1.6-.7-.7-1.6 0-6Z";
const INFINITY_PATH =
  "M18 12C14.5 7 12 5 9 5a7 7 0 0 0 0 14c3 0 5.5-2 9-7s6-7 9-7a7 7 0 0 1 0 14c-3 0-5.5-2-9-7Z";

export const LOADER_DRAWINGS = {
  atom: (
    <g className="loader__stroke">
      <circle cx="12" cy="12" r="9.5" />
      {range(3).map((i) => (
        <circle key={i} className="loader__meridian" cx="12" cy="12" r="9.5" style={vars({"--i": i})} />
      ))}
    </g>
  ),
  classic: range(12).map((i) => (
    <g key={i} transform={`rotate(${i * 30} 12 12)`}>
      <rect className="loader__spoke" height="5.5" rx="1" style={vars({"--i": i})} width="2" x="11" y="2" />
    </g>
  )),
  dots: range(3).map((i) => (
    <circle key={i} className="loader__bounce" cx={4.5 + i * 7.5} cy="12" r="2.75" style={vars({"--i": i})} />
  )),
  grid: range(9).map((i) => (
    <rect
      key={i}
      className="loader__cell"
      height="5.5"
      rx="var(--loader-radius)"
      style={vars({"--i": (i % 3) + Math.floor(i / 3)})}
      width="5.5"
      x={2 + (i % 3) * 7.25}
      y={2 + Math.floor(i / 3) * 7.25}
    />
  )),
  helix: range(7).flatMap((i) =>
    [0, 1].map((strand) => (
      <g key={`${i}-${strand}`} className="loader__depth" style={vars({"--i": i, "--strand": strand})}>
        <circle className="loader__strand" cx={3 + i * 3} cy="12" r="1.4" />
      </g>
    )),
  ),
  infinity: (
    <g className="loader__stroke loader__stroke--thick">
      <path className="loader__track" d={INFINITY_PATH} />
      <path className="loader__comet" d={INFINITY_PATH} pathLength="100" />
    </g>
  ),
  morph: range(MORPH_DOTS).map((i) => (
    <circle
      key={i}
      className="loader__morph"
      cx="0"
      cy="0"
      r="1"
      style={vars({
        "--circle": `${fixed(circle[i]![0])}px, ${fixed(circle[i]![1])}px`,
        "--square": `${fixed(square[i]![0])}px, ${fixed(square[i]![1])}px`,
        "--triangle": `${fixed(triangle[i]![0])}px, ${fixed(triangle[i]![1])}px`,
      })}
    />
  )),
  pulse: (
    <>
      <circle className="loader__halo" cx="12" cy="12" r="10" />
      <circle className="loader__core" cx="12" cy="12" r="4.5" />
    </>
  ),
  ring: (
    <g className="loader__stroke loader__stroke--thick">
      <circle className="loader__track" cx="12" cy="12" r="9.25" />
      <circle className="loader__spin" cx="12" cy="12" pathLength="100" r="9.25" strokeDasharray="28 72" />
    </g>
  ),
  scan: (
    <g className="loader__stroke">
      <rect className="loader__track" height="18" rx="var(--loader-radius)" width="18" x="3" y="3" />
      <path className="loader__scanline" d="M7 7h10" />
    </g>
  ),
  shuffle: range(3).map((i) => (
    <g key={i} transform={`rotate(${i * 90} 12 12)`}>
      <rect
        className="loader__tile"
        height="9"
        rx="var(--loader-radius)"
        style={vars({"--i": i})}
        width="9"
        x="13"
        y="2"
      />
    </g>
  )),
  sparkle: (
    [
      [10, 13.5, 1.3],
      [18.5, 6, 0.6],
      [19, 18, 0.45],
    ] as const
  ).map(([x, y, scale], i) => (
    <g key={i} transform={`translate(${x} ${y}) scale(${scale})`}>
      <path className="loader__star" d={STAR} style={vars({"--i": i})} />
    </g>
  )),
  twist: [-8, -4, 0, 4, 8].flatMap((y, row) => {
    const radius = Math.sqrt(9.5 ** 2 - y ** 2);

    return range(6).map((i) => (
      <g key={`${row}-${i}`} className="loader__depth" style={vars({"--i": i, "--row": row})}>
        <circle className="loader__orbit" cx="12" cy={12 + y} r="1" style={vars({"--r": `${fixed(radius)}px`})} />
      </g>
    ));
  }),
  wave: range(5).map((i) => (
    <rect key={i} className="loader__bar" height="18" rx="1.25" style={vars({"--i": i})} width="2.5" x={2 + i * 4.375} y="3" />
  )),
} satisfies Record<string, ReactNode>;

export type LoaderVariant = keyof typeof LOADER_DRAWINGS;
