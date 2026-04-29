const express = require("express");
const router = express.Router();
const axios = require("axios");
const Ticket = require("../models/ticket");

const GATEWAY_URL = process.env.GATEWAY_URL || "http://api-gateway:3000";

function generateTicketId() {
  const now = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TKT-${now}-${rand}`;
}

// POST /api/tickets/entry — process vehicle entry
router.post("/entry", async (req, res) => {
  try {
    const { licensePlate } = req.body;
    if (!licensePlate || licensePlate.trim() === "") {
      return res.status(400).json({ error: "licensePlate is required" });
    }

    // Step 1: Query the API Gateway for an available spot
    const spotsResponse = await axios.get(`${GATEWAY_URL}/api/spots`, {
      params: { status: "AVAILABLE" },
    });

    const availableSpots = spotsResponse.data;
    if (!availableSpots || availableSpots.length === 0) {
      return res.status(400).json({ error: "Parking is full. No available spots." });
    }

    // Step 2: Take the first available spot
    const assignedSpot = availableSpots[0];

    // Step 3: Update that spot to OCCUPIED via the API Gateway
    await axios.put(`${GATEWAY_URL}/api/spots/${assignedSpot.spotId}`, {
      status: "OCCUPIED",
    });

    // Step 4: Create the ticket record
    const ticket = new Ticket({
      ticketId: generateTicketId(),
      licensePlate: licensePlate.trim().toUpperCase(),
      spotId: assignedSpot.spotId,
      status: "ACTIVE",
      entryTime: new Date(),
    });

    await ticket.save();
    res.status(201).json({ message: "Entry ticket created successfully", ticket });
  } catch (err) {
    if (err.response) {
      return res.status(err.response.status).json({
        error: "Upstream service error",
        details: err.response.data,
      });
    }
    res.status(500).json({ error: "Failed to create ticket", details: err.message });
  }
});

// GET /api/tickets — list all tickets
router.get("/", async (req, res) => {
  try {
    const tickets = await Ticket.find().sort({ entryTime: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve tickets", details: err.message });
  }
});

// GET /api/tickets/:id — get a single ticket
router.get("/:id", async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: "Ticket not found" });
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve ticket", details: err.message });
  }
});

// PUT /api/tickets/:id/exit — process vehicle exit
router.put("/:id/exit", async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ error: "Ticket not found" });

    if (ticket.status === "EXITED") {
      return res.status(400).json({ error: "Vehicle has already exited" });
    }

    // Attempt to free up the parking spot via Gateway.
    // If the spot no longer exists (404), we still proceed with the exit.
    try {
      await axios.put(`${GATEWAY_URL}/api/spots/${ticket.spotId}`, {
        status: "AVAILABLE",
      });
    } catch (spotErr) {
      const statusCode = spotErr.response && spotErr.response.status;
      if (statusCode !== 404) {
        // Only block the exit for non-404 errors (e.g. network failure)
        return res.status(502).json({
          error: "Could not update spot status. Please try again.",
          details: spotErr.response ? spotErr.response.data : spotErr.message,
        });
      }
      // Spot was deleted — safe to continue marking ticket as EXITED
      console.warn(`[Ticketing] Spot ${ticket.spotId} not found during exit for ticket ${ticket.ticketId}. Proceeding anyway.`);
    }

    // Mark ticket as exited
    ticket.status = "EXITED";
    ticket.exitTime = new Date();
    await ticket.save();

    res.json({ message: "Vehicle exit processed successfully", ticket });
  } catch (err) {
    res.status(500).json({ error: "Failed to process exit", details: err.message });
  }
});

module.exports = router;
