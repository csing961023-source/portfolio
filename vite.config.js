import { fileURLToPath } from "node:url";
import restart from "vite-plugin-restart";

// GitHub Pages 部署在子路径下（/repo-name/），由 CI 通过 PUBLIC_BASE 注入；本地默认为根路径
const base = process.env.PUBLIC_BASE || "/";

export default {
    base,
    root: "src/", // Sources files (typically where index.html is)
    publicDir: "../public/", // Path from "root" to static assets (files that are served as they are)
    assetsInclude: ["**/*.glb"], // Treat .glb models as static assets (Lanyard card model)
    server: {
        host: true, // Open to local network and display URL
        open: !(
            "SANDBOX_URL" in process.env || "CODESANDBOX_HOST" in process.env
        ), // Open if it's not a CodeSandbox
    },
    build: {
        rolldownOptions: {
            input: {
                main: fileURLToPath(new URL("./src/index.html", import.meta.url)),
                about: fileURLToPath(new URL("./src/about/index.html", import.meta.url)),
            },
        },
        outDir: "../dist", // Output in the dist/ folder
        emptyOutDir: true, // Empty the folder first
        sourcemap: true, // Add sourcemap
    },
    plugins: [
        {
            name: "a24-directory-index",
            configureServer(server) {
                server.middlewares.use((req, res, next) => {
                    if (req.url?.split("?")[0] === "/a24/") {
                        req.url = req.url.replace("/a24/", "/a24/index.html");
                    }
                    next();
                });
            },
        },
        restart({ restart: ["../public/**"] }), // Restart server on static file change
    ],
};
