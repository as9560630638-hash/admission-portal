"use strict";
const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");

const dev = process.env.NODE_ENV !== "production";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    // LiteSpeed Passenger does not set x-forwarded-host by default.
    // Inject it from the Host header so Next.js App Router builds
    // correct public URLs for server-side 303 redirects (login, logout,
    // proxy guard). Without this, req.url resolves to http://localhost:PORT
    // and all Sign-In redirects land on http://localhost/admin.
    if (!req.headers["x-forwarded-host"] && req.headers["host"]) {
      const hostOnly = req.headers["host"].split(":")[0];
      const isLocal =
        hostOnly === "localhost" ||
        hostOnly === "127.0.0.1" ||
        hostOnly === "::1";
      if (!isLocal) {
        req.headers["x-forwarded-host"] = req.headers["host"];
      }
    }

    // Set x-forwarded-proto to "http" when LiteSpeed hasn't set it yet
    // (i.e., before SSL/TLS is active on the domain). Once SSL is live,
    // LiteSpeed sets this to "https" automatically and this fallback is skipped,
    // which allows cookies to become Secure=true without any code change.
    if (!req.headers["x-forwarded-proto"]) {
      req.headers["x-forwarded-proto"] = "http";
    }

    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  }).listen(port, (err) => {
    if (err) throw err;
    console.log("> Ready on port " + port);
  });
});
