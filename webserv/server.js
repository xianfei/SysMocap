// SysMocap forwarding server. Each worker owns one capture session.
const express = require("express");
const fs = require("node:fs");
const path = require("node:path");
const { timingSafeEqual } = require("node:crypto");
const { Server } = require("socket.io");
const httpx = require("./httpx");

const viewerFiles = [
    "kalidokit/dist/kalidokit.umd.js",
    "@pixiv/three-vrm/lib/three-vrm.module.js",
    "three/build/three.module.js",
    ...[
        "controls/OrbitControls", "curves/NURBSCurve", "curves/NURBSUtils",
        "libs/fflate.module", "libs/stats.module", "loaders/FBXLoader",
        "loaders/GLTFLoader", "utils/BufferGeometryUtils", "webxr/ARButton", "webxr/VRButton",
    ].map(name => "three/examples/jsm/" + name + ".js"),
];

function validRequest(req) {
    const { localAddress, localPort, encrypted } = req.socket;
    const hosts = [localAddress];
    if (localAddress === "127.0.0.1") hosts.push("localhost");
    const protocol = encrypted ? "https:" : "http:";
    const port = localPort === (encrypted ? 443 : 80) ? "" : ":" + localPort;
    return hosts.some(host => {
        const authority = host + port;
        return (req.headers.host === authority || req.headers.host === host + ":" + localPort)
            && (req.headers.origin === undefined || req.headers.origin === protocol + "//" + authority);
    });
}

function startServer({ port, allowLan, token, model, useXR }) {
    const secret = Buffer.from(token);
    function authorized(value) {
        if (typeof value !== "string" || value.length !== token.length) return false;
        const supplied = Buffer.from(value);
        return supplied.length === secret.length && timingSafeEqual(supplied, secret);
    }

    const app = express();
    app.disable("x-powered-by");
    app.use((req, res, next) => {
        if (!validRequest(req)) return res.sendStatus(403);
        res.setHeader("Referrer-Policy", "no-referrer");
        res.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' blob:; worker-src 'self' blob:; frame-ancestors 'none'");
        next();
    });
    for (const file of viewerFiles) {
        app.get("/viewer-assets/" + file, (req, res) => res.sendFile(path.join(__dirname, "../node_modules", file)));
    }
    app.use(express.static(path.join(__dirname, "public")));
    app.use((req, res, next) => {
        res.setHeader("Cache-Control", "no-store");
        const header = req.headers.authorization || "";
        if (!header.startsWith("Bearer ") || !authorized(header.slice(7))) return res.sendStatus(401);
        next();
    });

    const modelPath = path.resolve(__dirname, model.path);
    app.get("/model", (req, res) => res.sendFile(modelPath));
    app.get("/modelInfo", (req, res) => res.json({ ...model, path: "/model" }));
    app.get("/useWebXR", (req, res) => res.json(useXR));

    const server = httpx.createServer({
        key: fs.readFileSync(path.join(__dirname, "ssl/private.pem")),
        cert: fs.readFileSync(path.join(__dirname, "ssl/file.crt")),
    }, app);
    const channels = [server.http, server.https].map(listener => {
        const channel = new Server(listener, { allowRequest: (req, done) => done(null, validRequest(req)) });
        channel.engine.use((req, res, next) => validRequest(req) ? next() : next(new Error("Forbidden")));
        channel.use((socket, next) => authorized(socket.handshake.auth?.token) ? next() : next(new Error("Unauthorized")));
        return channel;
    });
    server.listen(port, allowLan ? "0.0.0.0" : "127.0.0.1");
    return frame => {
        for (const channel of channels) channel.emit("message", frame);
    };
}
module.exports = { startServer };
