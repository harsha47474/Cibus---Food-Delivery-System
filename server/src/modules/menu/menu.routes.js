import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { authorizeRoles } from "../../middleware/authorize.js";
import { upload } from "../../middleware/upload.js";
import {
  addMenuItem,
  getRestaurantMenu,
  updateMenuItem,
  toggleAvailability,
  deleteMenuItem,
} from "./menu.controller.js";

const router = Router();

router.use(authenticate, authorizeRoles("OWNER"));

router.get("/restaurants/:restaurantId/menu", getRestaurantMenu);
router.post(
  "/restaurants/:restaurantId/menu",
  upload.single("image"),
  addMenuItem
);
router.patch("/menu/:itemId", upload.single("image"), updateMenuItem);
router.patch("/menu/:itemId/availability", toggleAvailability);
router.delete("/menu/:itemId", deleteMenuItem);

export default router;
