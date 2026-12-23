import type {RechartsTheme} from "recharts";

import {linearGradient} from "recharts";

/** Series without a colour of their own start with the accent, then take the shades furthest from it. */
const COLORS = [3, 5, 1, 4, 2].map((shade) => `var(--chart-${shade})`);

/** Fades an area out towards the axis. */
export const FADE = linearGradient({
  stops: [
    {offset: 0, opacity: 0.28},
    {offset: 1, opacity: 0.02},
  ],
});

type Series = RechartsTheme["graphicalItems"][number];

// These are defaults: every prop of a Recharts component still wins over them.
const createTheme = (series: (color: string) => Series, cursor: RechartsTheme["cursor"]) =>
  ({
    barBackground: {fill: "var(--default)"},
    cursor,
    graphicalItems: COLORS.map(series),
    grid: {fill: "none", stroke: "color-mix(in oklab, var(--foreground) 12%, transparent)"},
    pageBackground: "var(--surface)",
    reference: {fill: "var(--default)", stroke: "var(--muted)", strokeDasharray: "6 4"},
  }) satisfies RechartsTheme;

const LINE_CURSOR = {fill: "none", stroke: "var(--muted)", strokeDasharray: "4 4", strokeOpacity: 0.6};

export const lineTheme = createTheme(
  (color) => ({fill: color, stroke: color, strokeWidth: 2}),
  LINE_CURSOR,
);

export const areaTheme = createTheme(
  (color) => ({fill: {color, definition: FADE}, stroke: color, strokeWidth: 2}),
  LINE_CURSOR,
);

export const barTheme = createTheme((color) => ({fill: color}), {
  fill: "var(--default)",
  fillOpacity: 0.6,
  stroke: "none",
});

export const radarTheme = createTheme(
  (color) => ({fill: color, fillOpacity: 0.15, stroke: color, strokeWidth: 2}),
  LINE_CURSOR,
);
