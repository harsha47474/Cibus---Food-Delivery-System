import mongoose from "mongoose";
import { Order } from "../../models/order.model.js";
import { Restaurant } from "../../models/restaurant.model.js";
import { ApiError } from "../../utils/ApiError.js";

const VALID_TRANSITIONS = {
  PLACED: ["ACCEPTED", "REJECTED"],
  ACCEPTED: ["PREPARING"],
  PREPARING: ["READY"],
};

const assertValidId = (id, label = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
};

const assertRestaurantOwnership = async (ownerId, restaurantId) => {
  assertValidId(restaurantId, "restaurant ID");
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    throw new ApiError(404, "Restaurant not found");
  }
  if (restaurant.ownerId.toString() !== ownerId.toString()) {
    throw new ApiError(403, "You do not have permission to access this restaurant's orders");
  }
  return restaurant;
};

export const getRestaurantOrders = async (
  ownerId,
  restaurantId,
  { status, from, to } = {}
) => {
  await assertRestaurantOwnership(ownerId, restaurantId);

  const filter = { restaurantId };
  if (status) {
    filter.orderStatus = status.toUpperCase();
  }
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }

  return Order.find(filter)
    .populate("customerId", "name email phone")
    .sort({ createdAt: -1 });
};

export const getOwnerOrderById = async (ownerId, orderId) => {
  assertValidId(orderId, "order ID");
  const order = await Order.findById(orderId).populate(
    "customerId",
    "name email phone"
  );
  if (!order) {
    throw new ApiError(404, "Order not found");
  }
  await assertRestaurantOwnership(ownerId, order.restaurantId);
  return order;
};

export const transitionOrderStatus = async (
  ownerId,
  orderId,
  nextStatus,
  note = ""
) => {
  const order = await getOwnerOrderById(ownerId, orderId);
  const allowedNext = VALID_TRANSITIONS[order.orderStatus] || [];

  if (!allowedNext.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Invalid status transition from ${order.orderStatus} to ${nextStatus}`
    );
  }

  if (nextStatus === "REJECTED" && !note.trim()) {
    throw new ApiError(400, "Rejection reason is required");
  }

  order.orderStatus = nextStatus;

  // If an already-paid online order is rejected, mark paymentStatus as REFUNDED
  // (actual Razorpay refund API call will be wired in Phase 7).
  if (nextStatus === "REJECTED" && order.paymentStatus === "PAID") {
    order.paymentStatus = "REFUNDED";
  }

  order.statusHistory.push({
    status: nextStatus,
    actorId: ownerId,
    at: new Date(),
    note: note.trim(),
  });

  await order.save();
  return order;
};
