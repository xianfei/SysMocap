// Owned by the Electron main process. The fixed key stays out of renderer settings and logs.
const fs = require("node:fs");
const path = require("node:path");
const { randomBytes } = require("node:crypto");
const { Worker } = require("node:worker_threads");
const newKey = () => randomBytes(32).toString("hex");

function createForwarding(directory, onError) {
    const keyPath = path.join(directory, "forwarding.key");
    let pendingKey;
    let session;
    let worker;
    let retired = Promise.resolve();

    function fixedKey(rotate) {
        if (!rotate) {
            try {
                const saved = fs.readFileSync(keyPath, "utf8");
                if (/^[a-f0-9]{64}$/.test(saved)) return saved;
            } catch (error) {
                if (error.code !== "ENOENT") throw error;
            }
        }
        const key = newKey();
        const tmp = keyPath + "." + newKey();
        fs.writeFileSync(tmp, key, { mode: 0o600, flag: "wx" });
        fs.renameSync(tmp, keyPath);
        return key;
    }

    function keyFor(temporary) {
        if (!temporary) return fixedKey(false);
        return pendingKey ||= newKey();
    }

    function retire() {
        if (worker) retired = worker.terminate();
        worker = null;
    }

    async function start(config) {
        retire();
        if (session?.temporary && !config.temporary) pendingKey = null;
        const next = { ...config, token: keyFor(config.temporary) };
        session = next;
        await retired;
        if (session !== next) return;
        worker = new Worker(path.join(__dirname, "worker.js"), { workerData: next });
        worker.on("error", error => {
            if (session === next) {
                stop();
                onError(error.code || "ERROR");
            }
        });
    }

    function stop() {
        session = null;
        pendingKey = null;
        retire();
    }

    async function rotate(temporary) {
        if (temporary) pendingKey = newKey();
        else fixedKey(true);
        if (session && session.temporary === temporary) await start(session);
    }

    return { start, stop, rotate, keyFor, broadcast: frame => worker?.postMessage(JSON.stringify(frame)) };
}
module.exports = { createForwarding };
