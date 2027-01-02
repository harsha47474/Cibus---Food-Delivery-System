import { ApiError } from "../../utils/ApiError.js";

const parseJsonIfString = (val) => {
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return val;
    }
  }
  return val;
};

export const validateCreateRestaurant = (body) => {
  const name = body.name?.trim();
  const phone = body.phone?.trim();
  const email = body.email?.trim() || "";
  const description = body.description?.trim() || "";

  if (!name || name.length < 2) {
    throw new ApiError(400, "Restaurant name must be at least 2 characters");
  }
  if (!phone || phone.length < 10) {
    throw new ApiError(400, "Valid contact phone is required");
  }

  const rawAddress = parseJsonIfString(body.address) || {};
  const line1 = rawAddress.line1?.trim() || body.line1?.trim();
  const city = rawAddress.city?.trim() || body.city?.trim();
  const state = rawAddress.state?.trim() || body.state?.trim();
  const postalCode = rawAddress.postalCode?.trim() || body.postalCode?.trim();

  if (!line1 || !city || !state || !postalCode) {
    throw new ApiError(
      400,
      "Complete address (line1, city, state, postalCode) is required"
    );
  }

  const lng = Number(rawAddress.coordinates?.[0] ?? body.longitude ?? 0);
  const lat = Number(rawAddress.coordinates?.[1] ?? body.latitude ?? 0);
  if (Number.isNaN(lng) || Number.isNaN(lat)) {
    throw new ApiError(400, "Valid longitude and latitude are required");
  }

  let cuisineTypes = parseJsonIfString(body.cuisineTypes);
  if (typeof cuisineTypes === "string") {
    cuisineTypes = cuisineTypes
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
  }
  if (!Array.isArray(cuisineTypes)) cuisineTypes = [];

  const openingHours = parseJsonIfString(body.openingHours);

  return {
    name,
    description,
    phone,
    email,
    cuisineTypes,
    address: {
      line1,
      city,
      state,
      postalCode,
      location: {
        type: "Point",
        coordinates: [lng, lat],
      },
    },
    ...(Array.isArray(openingHours) && { openingHours }),
  };
};

export const validateUpdateRestaurant = (body) => {
  const updates = {};

  if (body.name !== undefined) {
    const name = body.name.trim();
    if (name.length < 2) {
      throw new ApiError(400, "Restaurant name must be at least 2 characters");
    }
    updates.name = name;
  }
  if (body.description !== undefined) {
    updates.description = body.description.trim();
  }
  if (body.phone !== undefined) {
    const phone = body.phone.trim();
    if (phone.length < 10) {
      throw new ApiError(400, "Valid contact phone is required");
    }
    updates.phone = phone;
  }
  if (body.email !== undefined) {
    updates.email = body.email.trim();
  }

  if (body.cuisineTypes !== undefined) {
    let cuisines = parseJsonIfString(body.cuisineTypes);
    if (typeof cuisines === "string") {
      cuisines = cuisines
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);
    }
    if (Array.isArray(cuisines)) {
      updates.cuisineTypes = cuisines;
    }
  }

  const rawAddress = parseJsonIfString(body.address);
  if (rawAddress || body.line1 || body.city || body.state || body.postalCode) {
    const addr = rawAddress || {};
    const lng = Number(addr.coordinates?.[0] ?? body.longitude ?? 0);
    const lat = Number(addr.coordinates?.[1] ?? body.latitude ?? 0);
    updates.address = {
      line1: addr.line1?.trim() || body.line1?.trim() || "",
      city: addr.city?.trim() || body.city?.trim() || "",
      state: addr.state?.trim() || body.state?.trim() || "",
      postalCode: addr.postalCode?.trim() || body.postalCode?.trim() || "",
      location: {
        type: "Point",
        coordinates: [Number.isNaN(lng) ? 0 : lng, Number.isNaN(lat) ? 0 : lat],
      },
    };
  }

  if (body.openingHours !== undefined) {
    const openingHours = parseJsonIfString(body.openingHours);
    if (Array.isArray(openingHours)) {
      updates.openingHours = openingHours;
    }
  }

  return updates;
};
