import { ApiResponse } from "../../utils/ApiResponse.js";
import {
  validateCreateRestaurant,
  validateUpdateRestaurant,
} from "./restaurant.validation.js";
import * as restaurantService from "./restaurant.service.js";

export const createRestaurant = async (req, res, next) => {
  try {
    const data = validateCreateRestaurant(req.body);
    const restaurant = await restaurantService.createRestaurant(
      req.user._id,
      data,
      req.file
    );
    res
      .status(201)
      .json(
        new ApiResponse(201, { restaurant }, "Restaurant created (pending approval)")
      );
  } catch (error) {
    next(error);
  }
};

export const getMyRestaurants = async (req, res, next) => {
  try {
    const restaurants = await restaurantService.getOwnerRestaurants(req.user._id);
    res
      .status(200)
      .json(new ApiResponse(200, { restaurants }, "Owner restaurants fetched"));
  } catch (error) {
    next(error);
  }
};

export const getRestaurantById = async (req, res, next) => {
  try {
    const restaurant = await restaurantService.getOwnerRestaurantById(
      req.user._id,
      req.params.id
    );
    res
      .status(200)
      .json(new ApiResponse(200, { restaurant }, "Restaurant details fetched"));
  } catch (error) {
    next(error);
  }
};

export const updateRestaurant = async (req, res, next) => {
  try {
    const updates = validateUpdateRestaurant(req.body);
    const restaurant = await restaurantService.updateRestaurant(
      req.user._id,
      req.params.id,
      updates,
      req.file
    );
    res
      .status(200)
      .json(new ApiResponse(200, { restaurant }, "Restaurant updated"));
  } catch (error) {
    next(error);
  }
};

export const togglePause = async (req, res, next) => {
  try {
    const restaurant = await restaurantService.togglePauseRestaurant(
      req.user._id,
      req.params.id,
      req.body?.isPaused
    );
    res
      .status(200)
      .json(
        new ApiResponse(
          200,
          { restaurant },
          restaurant.isPaused
            ? "Restaurant orders paused"
            : "Restaurant accepting orders"
        )
      );
  } catch (error) {
    next(error);
  }
};

export const updateApprovalStatus = async (req, res, next) => {
  try {
    const restaurant = await restaurantService.adminUpdateApproval(
      req.params.id,
      req.body?.approvalStatus
    );
    res
      .status(200)
      .json(new ApiResponse(200, { restaurant }, "Approval status updated"));
  } catch (error) {
    next(error);
  }
};
