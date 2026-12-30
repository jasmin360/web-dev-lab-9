import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // forward API calls to the express server
    proxy: { "/courses": "http://localhost:4000" }
  }
});
