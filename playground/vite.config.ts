import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import {defineConfig} from "vite";

const src = decodeURIComponent(new URL("../src", import.meta.url).pathname);

export default defineConfig({
  // Relative, so that the build works in any folder, such as the one of GitHub Pages.
  base: "./",
  build: {chunkSizeWarningLimit: 1200},
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      {find: /^@tazkarti-tech\/ui$/, replacement: `${src}/index.ts`},
      {find: /^@tazkarti-tech\/ui\/(.+)$/, replacement: `${src}/components/$1/index.ts`},
    ],
  },
});
