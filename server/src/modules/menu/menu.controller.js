import { ApiResponse } from "../../utils/ApiResponse.js";
import {
  validateCreateMenuItem,
  validateUpdateMenuItem,
} from "./menu.validation.js";
import * as menuService from "./menu.service.js";

export const addMenuItem = async (req, res, next) => {
  try {
    const data = validateCreateMenuItem(req.body);
    const item = await menuService.addMenuItem(
      req.user._id,
      req.params.restaurantId,
      data,
      req.file
    );
    res
      .status(201)
      .json(new ApiResponse(201, { item }, "Menu item added successfully"));
  } catch (error) {
    next(error);
  }
};

export const getRestaurantMenu = async (req, res, next) => {
  try {
    const items = await menuService.getRestaurantMenu(
      req.user._id,
      req.params.restaurantId
    );
    res
      .status(200)
      .json(new ApiResponse(200, { items }, "Menu items fetched"));
  } catch (error) {
    next(error);
  }
};

export const updateMenuItem = async (req, res, next) => {
  try {
    const updates = validateUpdateMenuItem(req.body);
    const item = await menuService.updateMenuItem(
      req.user._id,
      req.params.itemId,
      updates,
      req.file
    );
    res
      .status(200)
      .json(new ApiResponse(200, { item }, "Menu item updated"));
  } catch (error) {
    next(error);
  }
};

export const toggleAvailability = async (req, res, next) => {
  try {
    const item = await menuService.toggleMenuItemAvailability(
      req.user._id,
      req.params.itemId,
      req.body?.isAvailable
    );
    res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { item },
          item.isAvailable ? "Item marked available" : "Item marked unavailable"
        )
      );
  } catch (error) {
    next(error);
  }
};

export const deleteMenuItem = async (req, res, next) => {
  try {
    await menuService.deleteMenuItem(req.user._id, req.params.itemId);
    res
      .status(200)
      .json(new ApiResponse(200, null, "Menu item deleted"));
  } catch (error) {
    next(error);
  }
};
