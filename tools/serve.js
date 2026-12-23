// Static file server with live-reload for previewing decks (Bun).
//   bun run core/tools/serve.js   serves the project root on :8099 (or $PORT)
//   bun run tools/serve.js        from core: serves the core; / redirects to
//   /example/
import { watch } from "node:fs";

const ROOT = process.cwd().replace(/\\/g, "/") + "/";
const PORT = Number(process.env.PORT || 8099);
const OWN_ORIGINS = [`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`];

const TYPES = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  svg: "image/svg+xml",
  md: "text/markdown; charset=utf-8",
};

// Polling, not SSE: a held-open stream per tab saturates the browser's ~6 connections per origin.
const RELOAD_SNIPPET =
  '<script>(function(){window.DEV_SERVER=true;var s=document.currentScript;var v=null;' +
  'function poll(){fetch("/__livereload",{cache:"no-store"}).then(function(r){return r.text();})' +
  '.then(function(t){if(v===null){v=t;}else if(t!==v){location.reload();}}).catch(function(){});}' +
  "setInterval(poll,1000);poll();if(s)s.remove();})()</script>";

// Scratch files, session logs, dot files, packages and Markdown: nothing a page loads.
const UNWATCHED = /^(tmp|sessions)(\/|$)|(^|\/)(\.|node_modules(\/|$))|\.md$/;

let version = 0;

// An editor's atomic save is several writes; the debounce bumps the version once.
let timer = null;
let lastChanged = "";
watch(ROOT, { recursive: true }, (_event, filename) => {
  if (filename && UNWATCHED.test(filename.replace(/\\/g, "/"))) return;
  if (filename) lastChanged = filename;
  clearTimeout(timer);
  timer = setTimeout(() => {
    version++;
    console.log(`change #${version} ← ${lastChanged}`);
  }, 150);
});

Bun.serve({
  port: PORT,
  hostname: "localhost",
  async fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/__livereload") {
      return new Response(String(version), {
        headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
      });
    }

    let path = decodeURIComponent(url.pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = Bun.file(ROOT + path);

    if (req.method === "PUT") {
      const allowed = OWN_ORIGINS.includes(req.headers.get("origin"))
        && path.endsWith(".html") && !path.includes("..") && (await file.exists());
      if (!allowed) return new Response("Forbidden", { status: 403 });
      await Bun.write(file, await req.text());
      return new Response(null, { status: 204 });
    }

    if (!(await file.exists())) {
      if (url.pathname === "/") return Response.redirect(new URL("/example/", url).href, 302);
      return new Response("Not found", { status: 404 });
    }

    const ext = path.split(".").pop().toLowerCase();
    const type = TYPES[ext] || "application/octet-stream";
    const headers = { "content-type": type, "cache-control": "no-store" };

    if (ext === "html" && !url.searchParams.has("thumb")) {
      let html = await file.text();
      html = html.replace(/<head[^>]*>/i, (head) => head + RELOAD_SNIPPET);
      return new Response(html, { headers });
    }
    return new Response(file, { headers });
  },
});

console.log(`serving ${ROOT} on http://localhost:${PORT} (live-reload on)`);
