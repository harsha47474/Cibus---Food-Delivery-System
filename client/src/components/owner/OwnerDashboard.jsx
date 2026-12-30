import React, { useEffect, useState } from "react";
import axios from "axios";
import { Store, Plus, MapPin, Pencil } from "lucide-react";
import { serverUrl } from "../../App";
import OwnerItemCard from "./OwnerItemCard";
import CreateShopModal from "./CreateShopModal";
import AddItemModal from "./AddItemModal";

export default function OwnerDashboard() {
  const [shops, setShops] = useState([]);
  const [selectedShopId, setSelectedShopId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [showShopModal, setShowShopModal] = useState(false);
  const [editingShop, setEditingShop] = useState(null);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  useEffect(() => {
    const fetchShops = async () => {
      try {
        const res = await axios.get(`${serverUrl}/api/shop/my-shop`, {
          withCredentials: true,
        });
        const list = Array.isArray(res.data)
          ? res.data
          : res.data
            ? [res.data]
            : [];
        setShops(list);
        if (list.length > 0) {
          setSelectedShopId(list[0]._id);
        }
      } catch (error) {
        if (error.response?.status !== 404) {
          console.error("Failed to fetch shops:", error);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchShops();
  }, []);

  const selectedShop = shops.find((s) => s._id === selectedShopId) || null;

  const handleShopSuccess = (savedShop, isEdit) => {
    if (isEdit) {
      setShops((prev) =>
        prev.map((s) =>
          s._id === savedShop._id ? { ...savedShop, items: s.items || [] } : s,
        ),
      );
    } else {
      const newShop = { ...savedShop, items: [] };
      setShops((prev) => [newShop, ...prev]);
      setSelectedShopId(newShop._id);
    }
  };

  const handleItemSuccess = (savedItem, isEdit) => {
    setShops((prev) =>
      prev.map((s) => {
        if (s._id !== selectedShopId) return s;
        const items = s.items || [];
        return {
          ...s,
          items: isEdit
            ? items.map((it) => (it._id === savedItem._id ? savedItem : it))
            : [savedItem, ...items],
        };
      }),
    );
  };

  const items = selectedShop?.items || [];
  const filteredItems =
    filter === "all" ? items : items.filter((it) => it.foodType === filter);

  return (
    <div className="mx-auto max-w-6xl px-4 py-4 md:py-5">
      {/* Top Bar: My Kitchens + Add New Shop */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-(--fg-color) md:text-2xl">
            Your Kitchens
          </h1>
          <p className="text-xs text-(--fg-color)/60 md:text-sm">
            Select a restaurant to view its banner, edit details, or manage menu items.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingShop(null);
            setShowShopModal(true);
          }}
          className="flex cursor-pointer items-center gap-1.5 rounded-full bg-(--primary-color) px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-(--primary-hover)"
        >
          <Plus className="h-4 w-4" />
          <span>New Shop</span>
        </button>
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-(--fg-color)/60">Loading your kitchens...</p>
      ) : shops.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-(--border-color) bg-(--card-color) p-10 text-center">
          <Store className="mx-auto h-10 w-10 text-(--primary-color)" />
          <h2 className="mt-3 text-lg font-semibold text-(--fg-color)">
            No shop created yet
          </h2>
          <p className="mt-1 text-sm text-(--fg-color)/65">
            Create your first restaurant profile to start listing dishes.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingShop(null);
              setShowShopModal(true);
            }}
            className="mt-5 cursor-pointer rounded-full bg-(--primary-color) px-5 py-2 text-sm font-medium text-white hover:bg-(--primary-hover)"
          >
            Create Shop
          </button>
        </div>
      ) : (
        <>
          {/* Horizontal Shop Selector (scrollable on mobile) */}
          <div className="mt-5 flex gap-3 overflow-x-auto pb-2">
            {shops.map((shop) => {
              const active = shop._id === selectedShopId;
              return (
                <button
                  key={shop._id}
                  type="button"
                  onClick={() => {
                    setSelectedShopId(shop._id);
                    setFilter("all");
                  }}
                  className={`flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2 text-left transition-all ${
                    active
                      ? "border-(--primary-color) bg-(--primary-color)/10 shadow-xs"
                      : "border-(--border-color) bg-(--card-color) hover:border-(--primary-color)/50"
                  }`}
                >
                  <img
                    src={shop.image}
                    alt={shop.name}
                    className="h-9 w-9 rounded-lg object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-(--fg-color)">
                      {shop.name}
                    </p>
                    <p className="text-[11px] text-(--fg-color)/60">
                      {shop.city}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Shop Banner */}
          {selectedShop && (
            <div className="mt-4 overflow-hidden rounded-xl border border-(--border-color) bg-(--card-color) shadow-xs">
              <div className="relative h-40 w-full md:h-52">
                <img
                  src={selectedShop.image}
                  alt={selectedShop.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/30 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-3 p-4 text-white md:flex-row md:items-end md:p-6">
                  <div>
                    <h2 className="text-2xl font-bold md:text-3xl">
                      {selectedShop.name}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-white/85 md:text-sm">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span>
                        {selectedShop.address}, {selectedShop.city},{" "}
                        {selectedShop.state}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingShop(selectedShop);
                        setShowShopModal(true);
                      }}
                      className="flex cursor-pointer items-center gap-1.5 rounded-full bg-white/90 px-4 py-1.5 text-xs font-semibold text-(--fg-color) transition-colors hover:bg-white md:text-sm"
                    >
                      <Pencil className="h-3.5 w-3.5 text-(--primary-color)" />
                      <span>Edit Shop</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(null);
                        setShowItemModal(true);
                      }}
                      className="flex cursor-pointer items-center gap-1.5 rounded-full bg-(--primary-color) px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-(--primary-hover) md:text-sm"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Item</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Menu Items Section */}
          {selectedShop && (
            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div>
                  <h3 className="text-base font-semibold text-(--fg-color) md:text-lg">
                    Menu Items
                  </h3>
                  <p className="text-xs text-(--fg-color)/60">
                    {filteredItems.length} of {items.length} items
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    { key: "all", label: "All" },
                    { key: "veg", label: "Pure veg" },
                    { key: "non-veg", label: "Non-veg" },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setFilter(tab.key)}
                      className={`cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                        filter === tab.key
                          ? "border-(--primary-color) bg-(--primary-color) text-white"
                          : "border-(--border-color) bg-(--card-color) text-(--fg-color) hover:border-(--primary-color)"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredItems.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-(--border-color) bg-(--card-color) p-8 text-center">
                  <p className="text-sm text-(--fg-color)/65">
                    No items in this shop yet. Add your first dish!
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredItems.map((item) => (
                    <OwnerItemCard
                      key={item._id}
                      item={item}
                      onEdit={(it) => {
                        setEditingItem(it);
                        setShowItemModal(true);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      <CreateShopModal
        isOpen={showShopModal}
        onClose={() => setShowShopModal(false)}
        existingShop={editingShop}
        onSuccess={handleShopSuccess}
      />
      <AddItemModal
        isOpen={showItemModal}
        onClose={() => setShowItemModal(false)}
        shopId={selectedShopId}
        existingItem={editingItem}
        onSuccess={handleItemSuccess}
      />
    </div>
  );
}
