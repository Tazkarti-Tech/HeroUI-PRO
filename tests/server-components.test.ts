// @vitest-environment node
import {expect, it} from "vitest";

const sources = import.meta.glob<string>("../src/**/*.{ts,tsx}", {
  eager: true,
  import: "default",
  query: "?raw",
});
const files = Object.entries(sources).map(([name, code]) => ({code, name}));
const isClient = (code: string) => code.startsWith('"use client"');

it("finds the source files", () => {
  expect(files.length).toBeGreaterThan(40);
});

it("marks every file that runs React as client code", () => {
  const unmarked = files.filter(({code}) => {
    const values = code.replace(/^(?:import|export) type [^;]*;/gm, "");

    return !isClient(code) && /from "react(?:-dom|-aria[^"]*)?"/.test(values);
  });

  expect(unmarked.map(({name}) => name)).toEqual([]);
});

// Properties of a client module cannot be read on the server, so `Sidebar.Item` would be undefined.
it("puts compound components together outside client files", () => {
  const wrong = files.filter(({code}) => isClient(code) && /= Object\.assign\([A-Z]/.test(code));
  const marked = files.filter(({code, name}) => /index\.ts$/.test(name) && isClient(code));

  expect([...wrong, ...marked].map(({name}) => name)).toEqual([]);
});

// Not every project installs these, so the main entry has to load without them.
it("keeps optional packages out of the main entry", () => {
  const optional = files.filter(({code}) =>
    /(?:from |import\()"(?:recharts|maplibre-gl|embla-carousel(?:-react)?|react-resizable-panels|shiki|react-markdown|remark-gfm|marked)[/"]/.test(
      code,
    ),
  );
  const folders = new Set(optional.map(({name}) => name.split("/").at(-2)!));
  const root = files.find(({name}) => name === "../src/index.ts")!.code;

  expect(folders).toContain("chart");
  expect(folders).toContain("map");
  expect(folders).toContain("carousel");
  expect(folders).toContain("resizable");
  expect(folders).toContain("code-block");
  expect(folders).toContain("markdown");
  for (const folder of folders) expect(root).not.toContain(`components/${folder}/`);
});
