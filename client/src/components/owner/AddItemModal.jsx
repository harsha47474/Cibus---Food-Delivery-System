import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import axios from "axios";
import { serverUrl } from "../../App";

const CATEGORIES = [
  "Snacks",
  "Main Course",
  "Desserts",
  "Pizza",
  "Burgers",
  "Sandwiches",
  "South Indian",
  "North Indian",
  "Chinese",
  "Fast Food",
  "Others",
];

export default function AddItemModal({
  isOpen,
  onClose,
  shopId,
  existingItem,
  onSuccess,
}) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [foodType, setFoodType] = useState("veg");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (existingItem) {
      setName(existingItem.name || "");
      setPrice(existingItem.price ?? "");
      setCategory(existingItem.category || CATEGORIES[0]);
      setFoodType(existingItem.foodType || "veg");
    } else {
      setName("");
      setPrice("");
      setCategory(CATEGORIES[0]);
      setFoodType("veg");
    }
    setImage(null);
    setErr("");
  }, [existingItem, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);
      formData.append("category", category);
      formData.append("foodType", foodType);
      if (shopId) {
        formData.append("shopId", shopId);
      }
      if (image) {
        formData.append("image", image);
      }

      const res = existingItem
        ? await axios.put(
            `${serverUrl}/api/item/edit-item/${existingItem._id}`,
            formData,
            { withCredentials: true },
          )
        : await axios.post(`${serverUrl}/api/item/add-item`, formData, {
            withCredentials: true,
          });

      onSuccess?.(res.data, Boolean(existingItem));
      onClose();
    } catch (error) {
      setErr(error.response?.data?.message || "Failed to save item");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl border border-(--border-color) bg-(--card-color) p-6 text-(--fg-color) shadow-lg">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            {existingItem ? "Edit Food Item" : "Add Food Item"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md p-1 text-(--fg-color)/60 hover:bg-(--muted-color)"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium">Item Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Margherita Pizza"
              className="w-full rounded-md border border-(--border-color) bg-(--muted-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color) focus:bg-(--card-color)"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-medium">Price</label>
              <input
                type="number"
                required
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="199"
                className="w-full rounded-md border border-(--border-color) bg-(--muted-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color) focus:bg-(--card-color)"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-medium">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-md border border-(--border-color) bg-(--muted-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color) focus:bg-(--card-color)"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium">Food Type</label>
            <div className="flex gap-2">
              {["veg", "non-veg"].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFoodType(type)}
                  className={`flex-1 cursor-pointer rounded-md border px-3 py-2 text-sm font-medium capitalize transition-colors ${
                    foodType === type
                      ? "border-(--primary-color) bg-(--primary-color)/10 text-(--primary-color)"
                      : "border-(--border-color) hover:bg-(--muted-color)"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[13px] font-medium">Item Image</label>
            <input
              type="file"
              accept="image/*"
              required={!existingItem}
              onChange={(e) => setImage(e.target.files?.[0] || null)}
              className="w-full rounded-md border border-(--border-color) bg-(--muted-color) px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-(--primary-color) file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-white"
            />
          </div>

          {err && <p className="text-sm text-red-500">{err}</p>}

          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-(--border-color) px-4 py-2 text-sm font-medium hover:bg-(--muted-color)"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="cursor-pointer rounded-full bg-(--primary-color) px-5 py-2 text-sm font-medium text-white hover:bg-(--primary-hover) disabled:opacity-60"
            >
              {loading
                ? "Saving..."
                : existingItem
                  ? "Save Changes"
                  : "Add Item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
