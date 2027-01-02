import { Router } from "express";
import {
  signup,
  login,
  refresh,
  logout,
  googleAuth,
  getMe,
} from "./auth.controller.js";
import { authenticate } from "../../middleware/authenticate.js";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.post("/google-auth", googleAuth);
router.get("/me", authenticate, getMe);

export default router;
