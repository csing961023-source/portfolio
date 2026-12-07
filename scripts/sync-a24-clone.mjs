// Rebuild the standalone A24 clone and copy its relative-base build into the
// portfolio's public/a24/ so the portfolio can serve it without a second port.
import { spawnSync } from "node:child_process";
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const app = resolve(root, "a24-clone");
const vite = resolve(root, "node_modules/vite/bin/vite.js");
const target = resolve(root, "public/a24");

const build = spawnSync(process.execPath, [vite, "build"], { cwd: app, stdio: "inherit" });
if (build.error) {
  console.error(build.error.message);
  process.exit(1);
}
if (build.status !== 0) process.exit(build.status ?? 1);

rmSync(target, { recursive: true, force: true });
cpSync(resolve(app, "dist"), target, { recursive: true });
// Old standalone links still open the same collection in the persistent host.
const index = resolve(target, "index.html");
const redirect = `<script>
  if (window === window.top) {
    const params = new URLSearchParams(location.search);
    const collection = params.get("collection");
    params.delete("collection");
    params.set("music", collection === "films" ? "films" : "instrumental");
    const portfolio = new URL("../", location.href);
    portfolio.search = params.toString();
    location.replace(portfolio);
  }
</script>`;
writeFileSync(index, readFileSync(index, "utf8").replace("<head>", `<head>\n    ${redirect}`));
console.log(`A24 clone built -> ${target}`);
console.log("Run the portfolio build to publish it: pnpm run build");
