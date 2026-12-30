import mongoose from "mongoose";

const openingHourSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      enum: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
      required: true,
    },
    openTime: { type: String, required: true }, // e.g., "09:00"
    closeTime: { type: String, required: true }, // e.g., "23:00"
    isClosed: { type: Boolean, default: false },
  },
  { _id: false }
);

const restaurantSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Restaurant name is required"],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },
    images: {
      type: [String],
      default: [],
    },
    cuisineTypes: {
      type: [String],
      default: [],
    },
    address: {
      line1: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      postalCode: { type: String, required: true, trim: true },
      location: {
        type: {
          type: String,
          enum: ["Point"],
          default: "Point",
        },
        coordinates: {
          type: [Number], // [longitude, latitude]
          required: true,
          validate: {
            validator: (v) => Array.isArray(v) && v.length === 2,
            message: "Coordinates must be [longitude, latitude]",
          },
        },
      },
    },
    openingHours: {
      type: [openingHourSchema],
      default: [],
    },
    isPaused: {
      type: Boolean,
      default: false,
    },
    approvalStatus: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "SUSPENDED"],
      default: "PENDING",
      index: true,
    },
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0, min: 0 },
    },
  },
  { timestamps: true }
);

restaurantSchema.index({ "address.location": "2dsphere" });
restaurantSchema.index({ approvalStatus: 1, isPaused: 1 });
restaurantSchema.index({ ownerId: 1, approvalStatus: 1 });

export const Restaurant = mongoose.model("Restaurant", restaurantSchema);
