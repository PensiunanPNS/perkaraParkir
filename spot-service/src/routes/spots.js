const express = require("express");
const router = express.Router();
const Spot = require("../models/spot");

// GET /api/spots — list all spots, optional ?status= filter
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status.toUpperCase();
    }
    const spots = await Spot.find(filter).sort({ spotId: 1 });
    res.json(spots);
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve spots", details: err.message });
  }
});

// GET /api/spots/:id — get one spot by spotId
router.get("/:id", async (req, res) => {
  try {
    const spot = await Spot.findOne({ spotId: req.params.id.toUpperCase() });
    if (!spot) return res.status(404).json({ error: "Spot not found" });
    res.json(spot);
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve spot", details: err.message });
  }
});

// POST /api/spots — create a new spot
router.post("/", async (req, res) => {
  try {
    const { spotId, status } = req.body;
    if (!spotId) return res.status(400).json({ error: "spotId is required" });
    const spot = new Spot({ spotId, status });
    await spot.save();
    res.status(201).json(spot);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Spot with this spotId already exists" });
    }
    res.status(500).json({ error: "Failed to create spot", details: err.message });
  }
});

// PUT /api/spots/:id — update a spot (status and/or rename spotId)
router.put("/:id", async (req, res) => {
  try {
    const { status, spotId: newSpotId } = req.body;
    const update = {};

    if (status) {
      if (!["AVAILABLE", "OCCUPIED"].includes(status.toUpperCase())) {
        return res.status(400).json({ error: "status must be AVAILABLE or OCCUPIED" });
      }
      update.status = status.toUpperCase();
    }
    if (newSpotId && newSpotId.trim()) {
      update.spotId = newSpotId.trim().toUpperCase();
    }
    if (Object.keys(update).length === 0) {
      return res.status(400).json({ error: "Provide at least one field: status or spotId" });
    }

    const spot = await Spot.findOneAndUpdate(
      { spotId: req.params.id.toUpperCase() },
      update,
      { new: true }
    );
    if (!spot) return res.status(404).json({ error: "Spot not found" });
    res.json(spot);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "A spot with this ID already exists" });
    }
    res.status(500).json({ error: "Failed to update spot", details: err.message });
  }
});

// DELETE /api/spots/:id — delete a spot
router.delete("/:id", async (req, res) => {
  try {
    const spot = await Spot.findOneAndDelete({ spotId: req.params.id.toUpperCase() });
    if (!spot) return res.status(404).json({ error: "Spot not found" });
    res.json({ message: "Spot deleted successfully", spot });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete spot", details: err.message });
  }
});

module.exports = router;
