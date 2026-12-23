// Emits dist/: unbundled ESM + .d.ts via tsc (keeps every "use client" directive),
// and one plain stylesheet that works with or without a Tailwind build step.
import {execFileSync} from "node:child_process";
import {existsSync} from "node:fs";
import {readFile, readdir, rm, writeFile} from "node:fs/promises";
import {createRequire} from "node:module";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const dist = path.join(root, "dist");

await rm(dist, {recursive: true, force: true});

const tsPackage = path.dirname(require.resolve("typescript/package.json"));
const tsc = path.join(tsPackage, "bin", "tsc");

execFileSync(process.execPath, [tsc, "-p", path.join(root, "tsconfig.build.json")], {
  cwd: root,
  stdio: "inherit",
});

const sheets = [path.join(root, "src/tokens.css")];
const componentsDir = path.join(root, "src/components");

for (const name of (await readdir(componentsDir)).sort()) {
  const sheet = path.join(componentsDir, name, `${name}.css`);

  if (existsSync(sheet)) sheets.push(sheet);
}

const css = await Promise.all(sheets.map((sheet) => readFile(sheet, "utf8")));

await writeFile(path.join(dist, "styles.css"), css.join("\n"));
console.log(`Built ${sheets.length - 1} component stylesheets into dist/styles.css`);
