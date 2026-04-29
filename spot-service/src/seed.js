const Spot = require("./models/spot");

const INITIAL_SPOTS = [
  { spotId: "A1", status: "AVAILABLE" },
  { spotId: "A2", status: "AVAILABLE" },
  { spotId: "B1", status: "AVAILABLE" },
  { spotId: "B2", status: "AVAILABLE" },
];

async function seedSpots() {
  const count = await Spot.countDocuments();
  if (count === 0) {
    await Spot.insertMany(INITIAL_SPOTS);
    console.log("[Seed] Inserted initial parking spots: A1, A2, B1, B2");
  } else {
    console.log(`[Seed] Spots collection already has ${count} records. Skipping seed.`);
  }
}

module.exports = seedSpots;
