import { ApiError } from "../../utils/ApiError.js";

const ALLOWED_FOOD_TYPES = ["VEG", "NON_VEG", "VEGAN"];

export const validateCreateMenuItem = (body) => {
  const name = body.name?.trim();
  const category = body.category?.trim();
  const description = body.description?.trim() || "";
  const foodType = (body.foodType || "VEG").toUpperCase();
  const price = Number(body.price);
  const preparationTime =
    body.preparationTime !== undefined ? Number(body.preparationTime) : 20;

  if (!name || name.length < 2) {
    throw new ApiError(400, "Item name must be at least 2 characters");
  }
  if (!category) {
    throw new ApiError(400, "Category is required");
  }
  if (!ALLOWED_FOOD_TYPES.includes(foodType)) {
    throw new ApiError(
      400,
      `Invalid foodType. Allowed: ${ALLOWED_FOOD_TYPES.join(", ")}`
    );
  }
  if (!Number.isInteger(price) || price < 0) {
    throw new ApiError(400, "Price must be a non-negative integer in paise");
  }
  if (Number.isNaN(preparationTime) || preparationTime < 1) {
    throw new ApiError(400, "Preparation time must be at least 1 minute");
  }

  return {
    name,
    description,
    price,
    category,
    foodType,
    preparationTime,
    isAvailable:
      body.isAvailable !== undefined
        ? body.isAvailable === true || body.isAvailable === "true"
        : true,
  };
};

export const validateUpdateMenuItem = (body) => {
  const updates = {};

  if (body.name !== undefined) {
    const name = body.name.trim();
    if (name.length < 2) {
      throw new ApiError(400, "Item name must be at least 2 characters");
    }
    updates.name = name;
  }
  if (body.description !== undefined) {
    updates.description = body.description.trim();
  }
  if (body.category !== undefined) {
    const category = body.category.trim();
    if (!category) throw new ApiError(400, "Category cannot be empty");
    updates.category = category;
  }
  if (body.foodType !== undefined) {
    const foodType = body.foodType.toUpperCase();
    if (!ALLOWED_FOOD_TYPES.includes(foodType)) {
      throw new ApiError(
        400,
        `Invalid foodType. Allowed: ${ALLOWED_FOOD_TYPES.join(", ")}`
      );
    }
    updates.foodType = foodType;
  }
  if (body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isInteger(price) || price < 0) {
      throw new ApiError(400, "Price must be a non-negative integer in paise");
    }
    updates.price = price;
  }
  if (body.preparationTime !== undefined) {
    const prep = Number(body.preparationTime);
    if (Number.isNaN(prep) || prep < 1) {
      throw new ApiError(400, "Preparation time must be at least 1 minute");
    }
    updates.preparationTime = prep;
  }
  if (body.isAvailable !== undefined) {
    updates.isAvailable =
      body.isAvailable === true || body.isAvailable === "true";
  }

  return updates;
};
