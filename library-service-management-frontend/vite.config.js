import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/auth": "http://localhost:8080",
      "/books": "http://localhost:8080",
      "/borrow": "http://localhost:8080",
      "/fine": "http://localhost:8080"
    }
  }
});