const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const spotsRouter = require("./routes/spots");
const seedSpots = require("./seed");

const app = express();
const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/parkingdb";

app.use(cors());
app.use(express.json());

app.use("/api/spots", spotsRouter);

app.get("/health", (req, res) => {
  res.json({ service: "spot-service", status: "ok" });
});

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log("[Spot Service] Connected to MongoDB");
    await seedSpots();
    app.listen(PORT, () => {
      console.log(`[Spot Service] Running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("[Spot Service] MongoDB connection error:", err.message);
    process.exit(1);
  });
