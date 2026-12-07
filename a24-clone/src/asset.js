const base = import.meta.env.BASE_URL.endsWith("/")
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

// Turn a public asset path into one that also works when the app is mounted
// under a sub-path (the portfolio serves the clone at /a24/).
export const asset = (path) => `${base}${String(path).replace(/^\/+/, "")}`;
export const discArt = item => asset(item.cover || `assets/discs/${item.slug}.webp`);
