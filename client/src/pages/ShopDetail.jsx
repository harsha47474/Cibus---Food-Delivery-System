import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { ArrowLeft, MapPin, Star, Navigation, ShoppingBag } from "lucide-react";
import { serverUrl } from "../App";
import Navbar from "../components/Navbar";

function getDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
}

function StarRating({ onRate, disabled }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={disabled}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onRate(star)}
          className="cursor-pointer p-0.5 disabled:opacity-50"
          aria-label={`Rate ${star} stars`}
        >
          <Star
            className={`h-4 w-4 transition-colors ${
              star <= hovered
                ? "fill-amber-400 text-amber-400"
                : "text-(--fg-color)/30"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function ShopDetail() {
  const { shopId } = useParams();
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [userCoords, setUserCoords] = useState(null);
  const [ratingBusy, setRatingBusy] = useState(false);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          setUserCoords({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
          }),
        () => {},
      );
    }
  }, []);

  useEffect(() => {
    const fetchShop = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${serverUrl}/api/shop/${shopId}`, {
          withCredentials: true,
        });
        setShop(res.data);
      } catch (error) {
        console.error("Failed to fetch shop:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchShop();
  }, [shopId]);

  const handleRateShop = async (rating) => {
    setRatingBusy(true);
    try {
      const res = await axios.post(
        `${serverUrl}/api/shop/rate/${shopId}`,
        { rating },
        { withCredentials: true },
      );
      setShop((prev) => (prev ? { ...prev, rating: res.data.rating } : prev));
    } catch (error) {
      console.error("Failed to rate shop:", error);
    } finally {
      setRatingBusy(false);
    }
  };

  const handleRateItem = async (itemId, rating) => {
    setRatingBusy(true);
    try {
      const res = await axios.post(
        `${serverUrl}/api/item/rate/${itemId}`,
        { rating },
        { withCredentials: true },
      );
      setShop((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          items: (prev.items || []).map((it) =>
            it._id === itemId ? { ...it, rating: res.data.rating } : it,
          ),
        };
      });
    } catch (error) {
      console.error("Failed to rate item:", error);
    } finally {
      setRatingBusy(false);
    }
  };

  const distanceKm =
    userCoords && shop?.location?.lat && shop?.location?.lon
      ? getDistanceKm(
          userCoords.lat,
          userCoords.lon,
          shop.location.lat,
          shop.location.lon,
        )
      : null;

  const items = shop?.items || [];
  const filteredItems =
    filter === "all" ? items : items.filter((it) => it.foodType === filter);

  return (
    <div className="min-h-screen w-full pb-12 text-(--fg-color)">
      <Navbar />

      <div className="mx-auto max-w-6xl px-4 pt-5">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="mb-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-(--border-color) bg-(--card-color) px-3.5 py-1.5 text-xs font-medium hover:border-(--primary-color)"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to restaurants</span>
        </button>

        {loading ? (
          <p className="text-sm text-(--fg-color)/60">Loading restaurant...</p>
        ) : !shop ? (
          <div className="rounded-2xl border border-(--border-color) bg-(--card-color) p-10 text-center">
            <p className="text-sm text-(--fg-color)/65">Restaurant not found.</p>
          </div>
        ) : (
          <>
            {/* Zomato-style Shop Banner */}
            <div className="overflow-hidden rounded-2xl border border-(--border-color) bg-(--card-color) shadow-xs">
              <div className="relative h-52 w-full md:h-72">
                <img
                  src={shop.image}
                  alt={shop.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-3 p-4 text-white md:flex-row md:items-end md:p-6">
                  <div>
                    <h1 className="text-2xl font-bold md:text-4xl">
                      {shop.name}
                    </h1>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-white/85 md:text-sm">
                      <MapPin className="h-4 w-4 shrink-0" />
                      <span>
                        {shop.address}, {shop.city}, {shop.state}
                      </span>
                    </p>
                    {distanceKm && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-300">
                        <Navigation className="h-3.5 w-3.5" />
                        <span>{distanceKm} km away from you</span>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 self-start rounded-xl bg-(--primary-color) px-3.5 py-2 text-white md:self-auto">
                    <Star className="h-4 w-4 fill-white" />
                    <span className="text-base font-bold">
                      {shop.rating?.count > 0
                        ? shop.rating.average.toFixed(1)
                        : "New"}
                    </span>
                    <span className="text-xs text-white/80">
                      ({shop.rating?.count || 0} ratings)
                    </span>
                  </div>
                </div>
              </div>

              {/* Rate this Shop bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--border-color) bg-(--card-color) px-4 py-3 md:px-6">
                <span className="text-xs font-medium text-(--fg-color)/75 md:text-sm">
                  Rate this restaurant:
                </span>
                <StarRating onRate={handleRateShop} disabled={ratingBusy} />
              </div>
            </div>

            {/* Menu Section */}
            <div className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">Order Online</h2>
                  <p className="text-xs text-(--fg-color)/60">
                    {filteredItems.length} of {items.length} dishes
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
                    No dishes available in this filter.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredItems.map((item) => (
                    <div
                      key={item._id}
                      className="overflow-hidden rounded-2xl border border-(--border-color) bg-(--card-color) transition-shadow hover:shadow-md"
                    >
                      <div className="relative h-40 w-full bg-(--muted-color)">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                        <span
                          className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white ${
                            item.foodType === "veg"
                              ? "bg-(--primary-color)"
                              : "bg-red-600"
                          }`}
                        >
                          {item.foodType === "veg" ? "Pure veg" : "Non-veg"}
                        </span>
                      </div>

                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-semibold text-(--fg-color)">
                              {item.name}
                            </h3>
                            <p className="text-xs text-(--fg-color)/60">
                              {item.category}
                            </p>
                          </div>
                          <span className="flex items-center gap-1 rounded-md bg-(--primary-color) px-2 py-0.5 text-xs font-semibold text-white">
                            <Star className="h-3 w-3 fill-white" />
                            <span>
                              {item.rating?.count > 0
                                ? item.rating.average.toFixed(1)
                                : "New"}
                            </span>
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-base font-bold text-(--primary-color)">
                            ₹{item.price}
                          </span>
                          <button
                            type="button"
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-(--primary-color) px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-(--primary-hover)"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>Add</span>
                          </button>
                        </div>

                        <div className="mt-2.5 flex items-center justify-between border-t border-(--border-color) pt-2">
                          <span className="text-[11px] text-(--fg-color)/60">
                            {(item.rating?.ratedBy || []).includes(userData?._id)
                              ? "You rated this"
                              : "Rate dish:"}
                          </span>
                          {(item.rating?.ratedBy || []).includes(userData?._id) ? (
                            <span className="text-[11px] font-medium text-(--primary-color)">
                              Rated
                            </span>
                          ) : (
                            <StarRating
                              onRate={(r) => handleRateItem(item._id, r)}
                              disabled={ratingBusy}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
