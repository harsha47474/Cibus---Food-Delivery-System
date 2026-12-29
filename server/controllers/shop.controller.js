import Shop from "../models/shop.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

export const getMyShop = async (req, res) => {
  try {
    const shops = await Shop.find({ owner: req.userId }).populate("items");
    return res.status(200).json(shops);
  } catch (error) {
    return res.status(500).json({ message: `Get shop error: ${error.message}` });
  }
};

export const getShopsByCity = async (req, res) => {
  try {
    const { city } = req.query;
    const filter = city
      ? { city: { $regex: new RegExp(`^${city}$`, "i") } }
      : {};
    const shops = await Shop.find(filter).populate("items");
    return res.status(200).json(shops);
  } catch (error) {
    return res.status(500).json({ message: `Get shops error: ${error.message}` });
  }
};

export const createShop = async (req, res) => {
  try {
    const { name, city, state, address } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Shop image is required" });
    }

    const imageUrl = await uploadOnCloudinary(req.file.path);
    if (!imageUrl) {
      return res.status(500).json({ message: "Failed to upload shop image" });
    }

    const shop = await Shop.create({
      name,
      city,
      state,
      address,
      image: imageUrl,
      owner: req.userId,
    });

    await shop.populate("owner");
    return res.status(201).json(shop);
  } catch (error) {
    return res.status(500).json({ message: `Create shop error: ${error.message}` });
  }
};

export const editShop = async (req, res) => {
  try {
    const { shopId } = req.params;
    const { name, city, state, address } = req.body;

    const shop = await Shop.findById(shopId);
    if (!shop) {
      return res.status(404).json({ message: "Shop not found" });
    }

    if (shop.owner.toString() !== req.userId) {
      return res.status(403).json({ message: "Unauthorized to edit this shop" });
    }

    if (req.file) {
      const imageUrl = await uploadOnCloudinary(req.file.path);
      if (!imageUrl) {
        return res.status(500).json({ message: "Failed to upload shop image" });
      }
      shop.image = imageUrl;
    }

    if (name !== undefined) shop.name = name;
    if (city !== undefined) shop.city = city;
    if (state !== undefined) shop.state = state;
    if (address !== undefined) shop.address = address;

    await shop.save();
    await shop.populate("owner");
    return res.status(200).json(shop);
  } catch (error) {
    return res.status(500).json({ message: `Edit shop error: ${error.message}` });
  }
};
