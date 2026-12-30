import Item from "../models/item.model.js";
import Shop from "../models/shop.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

export const addItem = async (req, res) => {
  try {
    const { name, category, price, foodType, shopId } = req.body;

    const shop = shopId
      ? await Shop.findOne({ _id: shopId, owner: req.userId })
      : await Shop.findOne({ owner: req.userId });
    if (!shop) {
      return res.status(404).json({ message: "Shop not found for this owner" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Item image is required" });
    }

    const imageUrl = await uploadOnCloudinary(req.file.path);
    if (!imageUrl) {
      return res.status(500).json({ message: "Failed to upload item image" });
    }

    const item = await Item.create({
      name,
      category,
      price,
      foodType,
      image: imageUrl,
      shop: shop._id,
    });

    shop.items.push(item._id);
    await shop.save();

    return res.status(201).json(item);
  } catch (error) {
    return res.status(500).json({ message: `Add item error: ${error.message}` });
  }
};

export const editItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { name, category, price, foodType } = req.body;

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    if (req.file) {
      const imageUrl = await uploadOnCloudinary(req.file.path);
      if (!imageUrl) {
        return res.status(500).json({ message: "Failed to upload item image" });
      }
      item.image = imageUrl;
    }

    if (name !== undefined) item.name = name;
    if (category !== undefined) item.category = category;
    if (price !== undefined) item.price = price;
    if (foodType !== undefined) item.foodType = foodType;

    await item.save();
    return res.status(200).json(item);
  } catch (error) {
    return res.status(500).json({ message: `Edit item error: ${error.message}` });
  }
};

export const rateItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const rating = Number(req.body.rating);

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    const alreadyRated = (item.rating?.ratedBy || []).some(
      (id) => id.toString() === req.userId,
    );
    if (alreadyRated) {
      return res
        .status(400)
        .json({ message: "You have already rated this item" });
    }

    const prevCount = item.rating?.count || 0;
    const prevAvg = item.rating?.average || 0;
    const newCount = prevCount + 1;
    const newAvg = Number(((prevAvg * prevCount + rating) / newCount).toFixed(1));

    item.rating = {
      average: newAvg,
      count: newCount,
      ratedBy: [...(item.rating?.ratedBy || []), req.userId],
    };
    await item.save();

    return res.status(200).json(item);
  } catch (error) {
    return res.status(500).json({ message: `Rate item error: ${error.message}` });
  }
};
