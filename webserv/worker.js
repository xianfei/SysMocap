const { parentPort, workerData } = require("node:worker_threads");
const { startServer } = require("./server");

const broadcast = startServer(workerData);
parentPort.on("message", broadcast);
