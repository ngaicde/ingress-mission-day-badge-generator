import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import pkg from "./package.json" with { type: "json" };

export default defineConfig({
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  // The main chunk is mostly React + MUI; decoders (utif2, ag-psd) are code-split out.
  build: { target: "es2022", chunkSizeWarningLimit: 800 },
});
