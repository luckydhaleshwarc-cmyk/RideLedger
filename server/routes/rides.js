import { Router } from "express";
import Ride from "../models/Ride.js";

const router = Router();

function buildSearchFilter(search) {
  if (!search || !search.trim()) return {};
  const regex = new RegExp(search.trim(), "i");
  return {
    $or: [
      { title: regex },
      { origin: regex },
      { destination: regex },
      { "photos.locationName": regex }
    ]
  };
}

router.get("/", async (req, res, next) => {
  try {
    const filter = buildSearchFilter(req.query.search);
    if (req.query.scope === "public") filter.isPublic = true;
    if (req.query.ownerToken) filter.ownerToken = req.query.ownerToken;
    const rides = await Ride.find(filter).sort({ rideDate: -1, createdAt: -1 });
    res.json(rides);
  } catch (err) {
    next(err);
  }
});

router.get("/public", async (req, res, next) => {
  try {
    const filter = { isPublic: true, ...buildSearchFilter(req.query.search) };
    const rides = await Ride.find(filter).sort({ rideDate: -1, createdAt: -1 });
    res.json(rides);
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const created = await Ride.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const updated = await Ride.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!updated) return res.status(404).json({ error: "Ride not found" });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const deleted = await Ride.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Ride not found" });
    res.json({ deleted: true, id: deleted._id });
  } catch (err) {
    next(err);
  }
});

export default router;