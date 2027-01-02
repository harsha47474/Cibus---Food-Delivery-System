import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { authorizeRoles } from "../../middleware/authorize.js";
import {
  getRestaurantOrders,
  getOrderById,
  acceptOrder,
  rejectOrder,
  prepareOrder,
  readyOrder,
} from "./order.controller.js";

const router = Router();

router.use(authenticate, authorizeRoles("OWNER"));

router.get("/restaurants/:restaurantId/orders", getRestaurantOrders);
router.get("/orders/:id", getOrderById);
router.patch("/orders/:id/accept", acceptOrder);
router.patch("/orders/:id/reject", rejectOrder);
router.patch("/orders/:id/prepare", prepareOrder);
router.patch("/orders/:id/ready", readyOrder);

export default router;
