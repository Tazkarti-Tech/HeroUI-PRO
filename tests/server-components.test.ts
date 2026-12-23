// @vitest-environment node
import {readdirSync, readFileSync} from "node:fs";
import {expect, it} from "vitest";

const src = new URL("../src/", import.meta.url);
const files = readdirSync(src, {encoding: "utf8", recursive: true})
  .filter((name) => /\.tsx?$/.test(name))
  .map((name) => ({code: readFileSync(new URL(name, src), "utf8"), name}));
const isClient = (code: string) => code.startsWith('"use client"');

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
