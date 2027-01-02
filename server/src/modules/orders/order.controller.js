import { ApiResponse } from "../../utils/ApiResponse.js";
import * as orderService from "./order.service.js";

export const getRestaurantOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getRestaurantOrders(
      req.user._id,
      req.params.restaurantId,
      {
        status: req.query.status,
        from: req.query.from,
        to: req.query.to,
      }
    );
    res
      .status(200)
      .json(new ApiResponse(200, { orders }, "Restaurant orders fetched"));
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await orderService.getOwnerOrderById(
      req.user._id,
      req.params.id
    );
    res
      .status(200)
      .json(new ApiResponse(200, { order }, "Order details fetched"));
  } catch (error) {
    next(error);
  }
};

export const acceptOrder = async (req, res, next) => {
  try {
    const order = await orderService.transitionOrderStatus(
      req.user._id,
      req.params.id,
      "ACCEPTED"
    );
    res.status(200).json(new ApiResponse(200, { order }, "Order accepted"));
  } catch (error) {
    next(error);
  }
};

export const rejectOrder = async (req, res, next) => {
  try {
    const order = await orderService.transitionOrderStatus(
      req.user._id,
      req.params.id,
      "REJECTED",
      req.body?.reason || ""
    );
    res.status(200).json(new ApiResponse(200, { order }, "Order rejected"));
  } catch (error) {
    next(error);
  }
};

export const prepareOrder = async (req, res, next) => {
  try {
    const order = await orderService.transitionOrderStatus(
      req.user._id,
      req.params.id,
      "PREPARING"
    );
    res
      .status(200)
      .json(new ApiResponse(200, { order }, "Order marked as preparing"));
  } catch (error) {
    next(error);
  }
};

export const readyOrder = async (req, res, next) => {
  try {
    const order = await orderService.transitionOrderStatus(
      req.user._id,
      req.params.id,
      "READY"
    );
    res
      .status(200)
      .json(new ApiResponse(200, { order }, "Order marked as ready"));
  } catch (error) {
    next(error);
  }
};
