import { defineConfig } from "vite";

// Relative base so the same build can be served standalone or under
// /a24/ inside the portfolio (public/a24). Runtime asset paths use
// import.meta.env.BASE_URL in src/asset.js for the same reason.
export default defineConfig({
  base: "./",
});
