import mongoose from "mongoose";

function isHttpUrl(value) {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const photoWaypointSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, "Photo URL is required"],
      trim: true,
      validate: { validator: isHttpUrl, message: "Photo URL must be http(s)" }
    },
    locationName: {
      type: String,
      required: [true, "Photo location name is required"],
      trim: true,
      maxlength: 120
    },
    mapsPinUrl: {
      type: String,
      trim: true,
      default: "",
      validate: { validator: isHttpUrl, message: "Maps pin URL must be http(s)" }
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 200,
      default: ""
    }
  },
  { _id: false }
);

const rideSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    origin: { type: String, required: true, trim: true, maxlength: 100 },
    destination: { type: String, required: true, trim: true, maxlength: 100 },
    mapsUrl: {
      type: String,
      trim: true,
      default: "",
      validate: { validator: isHttpUrl, message: "Route Maps URL must be http(s)" }
    },
    distanceKm: { type: Number, required: true, min: [0.1, "Distance must be >= 0.1 km"] },
    fuelCost: { type: Number, default: 0, min: 0 },
    tollCost: { type: Number, default: 0, min: 0 },
    otherCost: { type: Number, default: 0, min: 0 },
    rideDate: { type: Date, default: Date.now },
    notes: { type: String, trim: true, maxlength: 400, default: "" },
    isPublic: { type: Boolean, default: false },
    ownerToken: { type: String, trim: true, default: "" },
    photos: { type: [photoWaypointSchema], default: [] }
  },
  { timestamps: true }
);

export default mongoose.model("Ride", rideSchema);