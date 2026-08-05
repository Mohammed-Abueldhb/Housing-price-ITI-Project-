import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  build: {
    // The Random Forest model (src/model/houseModel.json) is intentionally bundled
    // into the app so it can run fully client-side - this is expected to be larger
    // than Vite's default 500kB warning threshold.
    chunkSizeWarningLimit: 2500,
  },
});
