import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    raisedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    category: {
      type: String,
      enum: [
        "MISSING_ITEM",
        "WRONG_ITEM",
        "FOOD_QUALITY",
        "LATE_DELIVERY",
        "PAYMENT_ISSUE",
        "OTHER",
      ],
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    status: {
      type: String,
      enum: ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"],
      default: "OPEN",
      index: true,
    },
    resolution: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

complaintSchema.index({ raisedBy: 1, createdAt: -1 });

export const Complaint = mongoose.model("Complaint", complaintSchema);
