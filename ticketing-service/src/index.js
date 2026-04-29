const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const ticketsRouter = require("./routes/tickets");

const app = express();
const PORT = process.env.PORT || 3002;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/parkingdb";

app.use(cors());
app.use(express.json());

app.use("/api/tickets", ticketsRouter);

app.get("/health", (req, res) => {
  res.json({ service: "ticketing-service", status: "ok" });
});

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("[Ticketing Service] Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`[Ticketing Service] Running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("[Ticketing Service] MongoDB connection error:", err.message);
    process.exit(1);
  });
