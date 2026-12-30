import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { MapPin, UtensilsCrossed, Sparkles, Star } from "lucide-react";
import { serverUrl } from "../../App";

const CATEGORIES = [
  "All",
  "Pizza",
  "Burgers",
  "South Indian",
  "North Indian",
  "Chinese",
  "Desserts",
  "Snacks",
  "Fast Food",
  "Main Course",
  "Sandwiches",
];

export default function UserDashboard() {
  const navigate = useNavigate();
  const { city } = useSelector((state) => state.user);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [foodFilter, setFoodFilter] = useState("all");

  useEffect(() => {
    const fetchShops = async () => {
      setLoading(true);
      try {
        const url = city
          ? `${serverUrl}/api/shop/by-city?city=${encodeURIComponent(city)}`
          : `${serverUrl}/api/shop/by-city`;
        const res = await axios.get(url, { withCredentials: true });
        setShops(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        console.error("Failed to fetch shops:", error);
        setShops([]);
      } finally {
        setLoading(false);
      }
    };
    fetchShops();
  }, [city]);

  // Flatten all items for food recommendations
  const allItems = shops.flatMap((shop) =>
    (shop.items || []).map((item) => ({
      ...item,
      shopName: shop.name,
      shopCity: shop.city,
    })),
  );

  // Filter shops by selected category and veg/non-veg filter
  const filteredShops = shops.filter((shop) => {
    const shopItems = shop.items || [];
    const matchesCategory =
      selectedCategory === "All" ||
      shopItems.some((it) => it.category === selectedCategory);
    const matchesFoodType =
      foodFilter === "all" ||
      shopItems.some((it) => it.foodType === foodFilter);
    return matchesCategory && matchesFoodType;
  });

  return (
    <div className="w-full pb-12">
      {/* Zomato-style Mint Green Hero */}
      <section className="w-full border-b border-(--border-color) bg-[#E3F1E3]">
        <div className="mx-auto max-w-6xl px-4 py-5 md:py-7">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-(--primary-color)">
            DELIVERING IN {city ? city.toUpperCase() : "YOUR AREA"}
          </p>
          <h1 className="mt-1 max-w-2xl text-xl font-semibold tracking-tight text-(--fg-color) md:text-2xl">
            Good food from kitchens around {city || "you"}
          </h1>
          <p className="mt-1 text-xs text-(--fg-color)/70 md:text-sm">
            Freshly prepared meals from local restaurants near your location.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        {/* Category Shortcuts */}
        <section className="mt-5">
          <h2 className="text-base font-semibold text-(--fg-color) md:text-lg">
            What are you craving?
          </h2>
          <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex shrink-0 cursor-pointer flex-col items-center gap-2 rounded-2xl border px-4 py-3 transition-all ${
                    active
                      ? "border-(--primary-color) bg-(--primary-color) text-white shadow-xs"
                      : "border-(--border-color) bg-(--card-color) text-(--fg-color) hover:border-(--primary-color)"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      active ? "bg-white/20" : "bg-[#E3F1E3]"
                    }`}
                  >
                    <UtensilsCrossed
                      className={`h-5 w-5 ${
                        active ? "text-white" : "text-(--primary-color)"
                      }`}
                    />
                  </div>
                  <span className="text-xs font-semibold whitespace-nowrap">
                    {cat}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Food Recommendations */}
        {allItems.length > 0 && (
          <section className="mt-6">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-(--primary-color)" />
              <h2 className="text-base font-semibold text-(--fg-color) md:text-lg">
                Recommended for you
              </h2>
            </div>

            <div className="mt-3 flex gap-3 overflow-x-auto pb-1.5">
              {allItems.slice(0, 10).map((item) => (
                <div
                  key={item._id}
                  className="w-52 shrink-0 overflow-hidden rounded-2xl border border-(--border-color) bg-(--card-color) transition-shadow hover:shadow-md"
                >
                  <div className="relative h-32 w-full bg-(--muted-color)">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={`absolute left-2.5 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white ${
                        item.foodType === "veg"
                          ? "bg-(--primary-color)"
                          : "bg-red-600"
                      }`}
                    >
                      {item.foodType === "veg" ? "Pure veg" : "Non-veg"}
                    </span>
                  </div>
                  <div className="p-3">
                    <h3 className="truncate text-sm font-semibold text-(--fg-color)">
                      {item.name}
                    </h3>
                    <p className="truncate text-xs text-(--fg-color)/60">
                      {item.shopName}
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-(--primary-color)">
                      ₹{item.price}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Restaurants Near User */}
        <section className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h2 className="text-base font-semibold text-(--fg-color) md:text-lg">
                Restaurants near {city || "you"}
              </h2>
              <p className="text-xs text-(--fg-color)/60">
                {filteredShops.length} of {shops.length} places
                {selectedCategory !== "All" ? ` serving ${selectedCategory}` : ""}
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
                  onClick={() => setFoodFilter(tab.key)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition-colors ${
                    foodFilter === tab.key
                      ? "border-(--primary-color) bg-(--primary-color) text-white"
                      : "border-(--border-color) bg-(--card-color) text-(--fg-color) hover:border-(--primary-color)"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-(--fg-color)/60">
              Finding restaurants near you...
            </p>
          ) : filteredShops.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-(--border-color) bg-(--card-color) p-10 text-center">
              <p className="text-sm text-(--fg-color)/65">
                {selectedCategory !== "All"
                  ? `No restaurants found serving ${selectedCategory} in ${city || "your area"}.`
                  : `No restaurants found in ${city || "your area"} yet.`}
              </p>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredShops.map((shop) => {
                const categories = [
                  ...new Set((shop.items || []).map((i) => i.category)),
                ].slice(0, 3);
                return (
                  <div
                    key={shop._id}
                    onClick={() => navigate(`/shop/${shop._id}`)}
                    className="group cursor-pointer overflow-hidden rounded-xl border border-(--border-color) bg-(--card-color) transition-shadow hover:shadow-md"
                  >
                    <div className="relative h-36 w-full overflow-hidden bg-(--muted-color)">
                      <img
                        src={shop.image}
                        alt={shop.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-bold text-(--fg-color)">
                          {shop.name}
                        </h3>
                        <span className="flex shrink-0 items-center gap-1 rounded-md bg-(--primary-color) px-2 py-0.5 text-xs font-semibold text-white">
                          <Star className="h-3 w-3 fill-white" />
                          <span>
                            {shop.rating?.count > 0
                              ? shop.rating.average.toFixed(1)
                              : "New"}
                          </span>
                        </span>
                      </div>

                      <p className="mt-1 flex items-center gap-1 text-xs text-(--fg-color)/65">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-(--primary-color)" />
                        <span className="truncate">
                          {shop.address}, {shop.city}
                        </span>
                      </p>

                      {categories.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {categories.map((cat) => (
                            <span
                              key={cat}
                              className="rounded-full border border-(--border-color) bg-(--muted-color) px-2.5 py-0.5 text-[11px] text-(--fg-color)/75"
                            >
                              {cat}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
