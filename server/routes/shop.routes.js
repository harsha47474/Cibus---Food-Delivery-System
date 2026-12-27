import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";
import { createShop, editShop } from "../controllers/shop.controller.js";

const shopRouter = express.Router();

shopRouter.post("/create-shop", isAuth, upload.single("image"), createShop);
shopRouter.put("/edit-shop/:shopId", isAuth, upload.single("image"), editShop);

export default shopRouter;
