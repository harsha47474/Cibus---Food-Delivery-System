import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { authorizeRoles } from "../../middleware/authorize.js";
import { upload } from "../../middleware/upload.js";
import {
  createRestaurant,
  getMyRestaurants,
  getRestaurantById,
  updateRestaurant,
  togglePause,
  updateApprovalStatus,
} from "./restaurant.controller.js";

const router = Router();

router.use(authenticate);

// Owner routes
router.post("/", authorizeRoles("OWNER"), upload.single("image"), createRestaurant);
router.get("/owner/mine", authorizeRoles("OWNER"), getMyRestaurants);
router.get("/:id", authorizeRoles("OWNER"), getRestaurantById);
router.patch("/:id", authorizeRoles("OWNER"), upload.single("image"), updateRestaurant);
router.patch("/:id/pause", authorizeRoles("OWNER"), togglePause);

// Minimal Admin approval route for Step 4.1
router.patch("/:id/approval", authorizeRoles("ADMIN"), updateApprovalStatus);

export default router;
