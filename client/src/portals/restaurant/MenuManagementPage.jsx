import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, UtensilsCrossed } from "lucide-react";
import { ClipLoader } from "react-spinners";
import {
  useGetMyRestaurantsQuery,
  useGetRestaurantMenuQuery,
  useAddMenuItemMutation,
  useUpdateMenuItemMutation,
  useToggleMenuItemAvailabilityMutation,
  useDeleteMenuItemMutation,
} from "../../app/api/baseApi";

const formatPaise = (paise) => `₹${(Number(paise || 0) / 100).toFixed(2)}`;

export default function MenuManagementPage() {
  const { data: restData, isLoading: isLoadingRestaurants } =
    useGetMyRestaurantsQuery();
  const restaurants = restData?.data?.restaurants || [];

  const [selectedRestaurantId, setSelectedRestaurantId] = useState("");

  useEffect(() => {
    if (!selectedRestaurantId && restaurants.length > 0) {
      setSelectedRestaurantId(restaurants[0]._id);
    }
  }, [restaurants, selectedRestaurantId]);

  const { data: menuData, isLoading: isLoadingMenu } =
    useGetRestaurantMenuQuery(selectedRestaurantId, {
      skip: !selectedRestaurantId,
    });
  const items = menuData?.data?.items || [];

  const [addMenuItem, { isLoading: isAdding }] = useAddMenuItemMutation();
  const [updateMenuItem, { isLoading: isUpdating }] =
    useUpdateMenuItemMutation();
  const [toggleAvailability] = useToggleMenuItemAvailabilityMutation();
  const [deleteMenuItem] = useDeleteMenuItemMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priceRupees, setPriceRupees] = useState("");
  const [category, setCategory] = useState("");
  const [foodType, setFoodType] = useState("VEG");
  const [imageFile, setImageFile] = useState(null);
  const [err, setErr] = useState("");

  const openAddModal = () => {
    setEditingItem(null);
    setName("");
    setDescription("");
    setPriceRupees("");
    setCategory("");
    setFoodType("VEG");
    setImageFile(null);
    setErr("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setName(item.name || "");
    setDescription(item.description || "");
    setPriceRupees(String((item.price || 0) / 100));
    setCategory(item.category || "");
    setFoodType(item.foodType || "VEG");
    setImageFile(null);
    setErr("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    const pricePaise = Math.round(Number(priceRupees) * 100);
    if (Number.isNaN(pricePaise) || pricePaise < 0) {
      return setErr("Please enter a valid non-negative price");
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("price", String(pricePaise));
    formData.append("category", category);
    formData.append("foodType", foodType);
    if (imageFile) {
      formData.append("image", imageFile);
    }

    try {
      if (editingItem) {
        await updateMenuItem({ itemId: editingItem._id, formData }).unwrap();
      } else {
        await addMenuItem({
          restaurantId: selectedRestaurantId,
          formData,
        }).unwrap();
      }
      setModalOpen(false);
    } catch (error) {
      setErr(error?.data?.message || "Failed to save menu item");
    }
  };

  const saving = isAdding || isUpdating;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Menu management</h1>
        <p className="text-sm text-(--muted-text)">
          Edit dishes, photos and availability in the customer menu.
        </p>
      </div>

      {/* Restaurant Selector + Add Button */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={selectedRestaurantId}
          onChange={(e) => setSelectedRestaurantId(e.target.value)}
          disabled={isLoadingRestaurants || restaurants.length === 0}
          className="rounded-lg border border-(--border-color) bg-(--card-color) px-3 py-2 text-sm min-w-60 outline-none focus:border-(--primary-color)"
        >
          {restaurants.length === 0 && (
            <option value="">No restaurants found</option>
          )}
          {restaurants.map((r) => (
            <option key={r._id} value={r._id}>
              {r.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={!selectedRestaurantId}
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-(--primary-color) px-4 py-2 text-sm font-semibold text-white hover:bg-(--primary-hover) disabled:opacity-50 transition"
        >
          <Plus size={16} />
          Add menu item
        </button>
      </div>

      {/* Menu Table */}
      <div className="rounded-xl border border-(--border-color) bg-(--card-color) overflow-hidden">
        {isLoadingMenu ? (
          <p className="p-6 text-sm text-(--muted-text)">Loading menu...</p>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-(--muted-text)">
            No menu items yet for this restaurant.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-(--muted-color) text-xs font-semibold text-(--fg-color)">
                <tr>
                  <th className="px-5 py-3">Dish</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Availability</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border-color)">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-(--bg-color)/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover border border-(--border-color)"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-(--muted-color) text-(--primary-color) flex items-center justify-center">
                            <UtensilsCrossed size={16} />
                          </div>
                        )}
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-xs text-(--muted-text)">
                            {item.foodType}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-(--muted-text)">
                      {item.category}
                    </td>
                    <td className="px-5 py-3.5 font-medium">
                      {formatPaise(item.price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          toggleAvailability({
                            itemId: item._id,
                            isAvailable: !item.isAvailable,
                          })
                        }
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          item.isAvailable
                            ? "bg-emerald-50 text-(--success-color)"
                            : "bg-amber-50 text-(--warning-color)"
                        }`}
                      >
                        {item.isAvailable ? "Available" : "Unavailable"}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-(--border-color) text-xs font-medium hover:bg-(--bg-color)"
                      >
                        <Pencil size={12} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMenuItem(item._id)}
                        className="inline-flex items-center p-1.5 rounded-lg border border-(--border-color) text-(--error-color) hover:bg-red-50"
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-(--border-color) bg-(--card-color) p-6 space-y-4 shadow-lg">
            <h2 className="text-lg font-bold">
              {editingItem ? "Edit menu item" : "Add menu item"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={priceRupees}
                    onChange={(e) => setPriceRupees(e.target.value)}
                    className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Burgers"
                    className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Food type *
                </label>
                <select
                  value={foodType}
                  onChange={(e) => setFoodType(e.target.value)}
                  className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                >
                  <option value="VEG">VEG</option>
                  <option value="NON_VEG">NON_VEG</option>
                  <option value="VEGAN">VEGAN</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Image (Cloudinary)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-(--muted-text)"
                />
              </div>

              {err && (
                <p className="text-xs font-medium text-(--error-color)">
                  {err}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-(--border-color) text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-(--primary-color) text-xs font-semibold text-white hover:bg-(--primary-hover) disabled:opacity-60"
                >
                  {saving ? <ClipLoader size={14} color="#fff" /> : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
