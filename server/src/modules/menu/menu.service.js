import mongoose from "mongoose";
import { MenuItem } from "../../models/menuItem.model.js";
import { Restaurant } from "../../models/restaurant.model.js";
import { ApiError } from "../../utils/ApiError.js";
import { uploadImageToCloudinary } from "../../config/cloudinary.js";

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
    throw new ApiError(
      403,
      "You do not have permission to manage this restaurant's menu"
    );
  }
  return restaurant;
};

const findOwnedMenuItem = async (ownerId, itemId) => {
  assertValidId(itemId, "menu item ID");
  const item = await MenuItem.findById(itemId);
  if (!item) {
    throw new ApiError(404, "Menu item not found");
  }
  await assertRestaurantOwnership(ownerId, item.restaurantId);
  return item;
};

export const addMenuItem = async (ownerId, restaurantId, data, file) => {
  await assertRestaurantOwnership(ownerId, restaurantId);

  let image = "";
  if (file) {
    image = await uploadImageToCloudinary(file.buffer, "cibus/menu");
  }

  return MenuItem.create({
    ...data,
    restaurantId,
    image,
  });
};

export const getRestaurantMenu = async (ownerId, restaurantId) => {
  await assertRestaurantOwnership(ownerId, restaurantId);
  return MenuItem.find({ restaurantId }).sort({ createdAt: -1 });
};

export const updateMenuItem = async (ownerId, itemId, updates, file) => {
  const item = await findOwnedMenuItem(ownerId, itemId);

  if (file) {
    updates.image = await uploadImageToCloudinary(file.buffer, "cibus/menu");
  }

  Object.assign(item, updates);
  await item.save();
  return item;
};

export const toggleMenuItemAvailability = async (
  ownerId,
  itemId,
  isAvailable
) => {
  const item = await findOwnedMenuItem(ownerId, itemId);
  item.isAvailable =
    typeof isAvailable === "boolean" ? isAvailable : !item.isAvailable;
  await item.save();
  return item;
};

export const deleteMenuItem = async (ownerId, itemId) => {
  const item = await findOwnedMenuItem(ownerId, itemId);
  await item.deleteOne();
  return item;
};
