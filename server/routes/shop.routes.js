import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";
import { createShop, editShop, getMyShop, getShopsByCity } from "../controllers/shop.controller.js";

const shopRouter = express.Router();

shopRouter.get("/my-shop", isAuth, getMyShop);
shopRouter.get("/by-city", isAuth, getShopsByCity);
shopRouter.post("/create-shop", isAuth, upload.single("image"), createShop);
shopRouter.put("/edit-shop/:shopId", isAuth, upload.single("image"), editShop);

export default shopRouter;
