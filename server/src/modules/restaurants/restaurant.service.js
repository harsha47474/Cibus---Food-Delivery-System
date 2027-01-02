import mongoose from "mongoose";
import { Restaurant } from "../../models/restaurant.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { uploadImageToCloudinary } from "../../config/cloudinary.js";

const assertValidId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Invalid restaurant ID");
  }
};

const findOwnedRestaurant = async (ownerId, restaurantId) => {
  assertValidId(restaurantId);
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    throw new ApiError(404, "Restaurant not found");
  }
  if (restaurant.ownerId.toString() !== ownerId.toString()) {
    throw new ApiError(403, "You do not have permission to access this restaurant");
  }
  return restaurant;
};

export const createRestaurant = async (ownerId, data, file) => {
  let images = [];
  if (file) {
    const url = await uploadImageToCloudinary(file.buffer, "cibus/restaurants");
    images = [url];
  }

  const restaurant = await Restaurant.create({
    ...data,
    ownerId,
    images,
    approvalStatus: "PENDING",
    isPaused: false,
  });

  return restaurant;
};

export const getOwnerRestaurants = async (ownerId) => {
  return Restaurant.find({ ownerId }).sort({ createdAt: -1 });
};

export const getOwnerRestaurantById = async (ownerId, restaurantId) => {
  return findOwnedRestaurant(ownerId, restaurantId);
};

export const updateRestaurant = async (ownerId, restaurantId, updates, file) => {
  const restaurant = await findOwnedRestaurant(ownerId, restaurantId);

  if (file) {
    const url = await uploadImageToCloudinary(file.buffer, "cibus/restaurants");
    updates.images = [url, ...restaurant.images.slice(1)];
  }

  Object.assign(restaurant, updates);
  await restaurant.save();
  return restaurant;
};

export const togglePauseRestaurant = async (ownerId, restaurantId, isPaused) => {
  const restaurant = await findOwnedRestaurant(ownerId, restaurantId);
  restaurant.isPaused =
    typeof isPaused === "boolean" ? isPaused : !restaurant.isPaused;
  await restaurant.save();
  return restaurant;
};

export const adminUpdateApproval = async (restaurantId, approvalStatus) => {
  assertValidId(restaurantId);
  const allowed = ["APPROVED", "REJECTED", "SUSPENDED"];
  if (!allowed.includes(approvalStatus)) {
    throw new ApiError(400, `Invalid status. Allowed: ${allowed.join(", ")}`);
  }

  const restaurant = await Restaurant.findByIdAndUpdate(
    restaurantId,
    { approvalStatus },
    { new: true }
  );
  if (!restaurant) {
    throw new ApiError(404, "Restaurant not found");
  }
  return restaurant;
};
