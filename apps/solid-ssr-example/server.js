import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createServer as createVite, preview } from "vite";

const production = process.argv.includes("--production");
const port = Number(process.env.PORT ?? 5173);

// Vite's own, wherever it puts it
const ENTRY = /<script(?=[^>]* async)[^>]*><\/script>/;

async function respond(request, response, next, vite) {
  if (request.url !== "/") return next();
  try {
    const file = production ? "dist/client/index.html" : "index.html";
    let html = await readFile(new URL(file, import.meta.url), "utf8");
    if (vite) html = await vite.transformIndexHtml("/", html);
    const { head, stream } = vite
      ? await vite.ssrLoadModule("/src/server.jsx")
      : await import("./dist/server/server.js");

    let [entry] = html.match(ENTRY);
    const [before, after] = html
      .replace(ENTRY, "")
      .replace("<!--hydration-->", () => head())
      .split("<!--app-->");
    response.setHeader("Content-Type", "text/html");
    response.write(before);
    stream().pipe({
      write(chunk) {
        // After the shell, so it hydrates while the rest streams in
        response.write(chunk + entry);
        entry = "";
      },
      end: () => response.end(after),
    });
  } catch (error) {
    next(error);
  }
}

if (production) {
  await preview({
    build: { outDir: "dist/client" },
    preview: { port },
    plugins: [
      {
        name: "render",
        configurePreviewServer: ({ middlewares }) =>
          void middlewares.use((...args) => respond(...args)),
      },
    ],
  });
} else {
  const vite = await createVite({
    server: { middlewareMode: true },
    appType: "custom",
  });
  createServer((request, response) => {
    vite.middlewares(request, response, () =>
      respond(
        request,
        response,
        (error) => {
          if (error) console.error(error);
          response.statusCode = error ? 500 : 404;
          response.end();
        },
        vite,
      ),
    );
  }).listen(port);
}
console.log(`http://localhost:${port}`);
