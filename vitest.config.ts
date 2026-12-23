import {defineConfig} from "vitest/config";

const src = decodeURIComponent(new URL("./src", import.meta.url).pathname);

export default defineConfig({
  resolve: {
    alias: [
      {find: /^@tazkarti-tech\/ui$/, replacement: `${src}/index.ts`},
      {find: /^@tazkarti-tech\/ui\/(.+)$/, replacement: `${src}/components/$1/index.ts`},
    ],
  },
  test: {environment: "jsdom", include: ["tests/**/*.test.{ts,tsx}"], setupFiles: ["tests/setup.ts"]},
});
