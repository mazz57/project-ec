import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(bodyParser.json());

let latestData = {
  uvIndex: 0,
  lux: 0,
  lightType: "Dark Room",
  motionStatus: "Stationary",
  stepCount: 0,
  sleeping: false,
};

// === Simulate random sensor updates every 2 seconds ===
setInterval(() => {
  latestData.uvIndex = parseFloat((Math.random() * 10).toFixed(2));
  latestData.lux = Math.floor(Math.random() * 10000);
  latestData.stepCount += Math.floor(Math.random() * 5);
  latestData.sleeping = Math.random() < 0.2;
  latestData.motionStatus = latestData.sleeping
    ? "Sleeping"
    : Math.random() < 0.5
    ? "Stationary"
    : "Walking / Moving";

  if (latestData.uvIndex > 7 && latestData.lux > 9000) {
    latestData.lightType = "Direct Sunlight (Outdoor)";
  } else if (latestData.uvIndex > 1 && latestData.lux > 2000) {
    latestData.lightType = "Morning Sunlight (Near Window)";
  } else {
    latestData.lightType = "Indoor / Dim Room";
  }

  io.emit("newData", latestData);
  console.log("🛰️ Simulated Data Sent:", latestData);
}, 2000);

app.get("/api/watchdata", (req, res) => res.json(latestData));

app.post("/api/watchdata", (req, res) => {
  latestData = req.body;
  latestData.heartRate = Math.floor(Math.random() * 40 + 70); // 70–110 BPM
  latestData.spo2 = Math.floor(Math.random() * 5 + 95); // 95–100%

  io.emit("newData", latestData);
  res.json({ message: "Data updated manually." });
});

const PORT = 5000;
server.listen(PORT, () =>
  console.log(`🚀 WebSocket + API server running at http://localhost:${PORT}`)
);
