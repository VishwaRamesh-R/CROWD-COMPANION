const { onRequest } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { app, simulateCrowd } = require("./server");

// 1. HTTP API and Socket.io Proxy
exports.api = onRequest({ 
  cors: true,
  minInstances: 0,
}, app);

// 2. Scheduled Simulation (every 1 minute)
// Standard serverless functions can't run persistent loops, 
// so we trigger the simulation periodically.
exports.simulationscheduler = onSchedule("every 1 minutes", async (event) => {
  console.log("Running scheduled crowd simulation...");
  await simulateCrowd();
});
