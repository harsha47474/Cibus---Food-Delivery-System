import React, { useEffect, useState } from "react";
import { X, MapPin, LocateFixed } from "lucide-react";
import axios from "axios";
import { serverUrl } from "../../App";

export default function CreateShopModal({
  isOpen,
  onClose,
  existingShop,
  onSuccess,
}) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [coords, setCoords] = useState(null);
  const [image, setImage] = useState(null);
  const [locating, setLocating] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (existingShop) {
      setName(existingShop.name || "");
      setAddress(existingShop.address || "");
      setCity(existingShop.city || "");
      setState(existingShop.state || "");
    } else {
      setName("");
      setAddress("");
      setCity("");
      setState("");
    }
    setCoords(null);
    setImage(null);
    setErr("");
  }, [existingShop, isOpen]);

  if (!isOpen) return null;

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setErr("Geolocation is not supported by your browser");
      return;
    }
    setLocating(true);
    setErr("");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lon: longitude });
        try {
          const geoApiKey = import.meta.env.VITE_GEOAPIKEY;
          const res = await axios.get(
            `https://api.geoapify.com/v1/geocode/reverse?lat=${latitude}&lon=${longitude}&apiKey=${geoApiKey}`,
          );
          const props = res?.data?.features?.[0]?.properties;
          if (props) {
            setAddress(
              props.address_line1 || props.formatted || `${latitude}, ${longitude}`,
            );
            setCity(
              props.city ||
                props.town ||
                props.village ||
                props.county ||
                props.state_district ||
                "",
            );
            setState(props.state || "");
          }
        } catch (error) {
          setErr("Could not fetch address from coordinates");
        } finally {
          setLocating(false);
        }
      },
      (error) => {
        setErr(error.message || "Location permission denied");
        setLocating(false);
      },
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("address", address);
      formData.append("city", city);
      formData.append("state", state);
      if (coords) {
        formData.append("lat", coords.lat);
        formData.append("lon", coords.lon);
      }
      if (image) {
        formData.append("image", image);
      }

      const res = existingShop
        ? await axios.put(
            `${serverUrl}/api/shop/edit-shop/${existingShop._id}`,
            formData,
            { withCredentials: true },
          )
        : await axios.post(`${serverUrl}/api/shop/create-shop`, formData, {
            withCredentials: true,
          });

      onSuccess?.(res.data, Boolean(existingShop));
      onClose();
    } catch (error) {
      setErr(error.response?.data?.message || "Failed to save shop");
    } finally {
      setLoading(false);
    }
  };

  const mapQuery = coords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${coords.lon - 0.01},${coords.lat - 0.01},${coords.lon + 0.01},${coords.lat + 0.01}&layer=mapnik&marker=${coords.lat},${coords.lon}`
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
      <div className="my-auto w-full max-w-lg rounded-2xl border border-(--border-color) bg-(--card-color) p-5 text-(--fg-color) shadow-xl md:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            {existingShop ? "Edit Shop" : "Create New Shop"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md p-1 text-(--fg-color)/60 hover:bg-(--muted-color)"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium">Shop Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Spice Garden Kitchen"
              className="w-full rounded-lg border border-(--border-color) bg-(--muted-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color) focus:bg-(--card-color)"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-medium">Address</label>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={locating}
                className="flex cursor-pointer items-center gap-1 text-xs font-medium text-(--primary-color) hover:underline disabled:opacity-60"
              >
                <LocateFixed className="h-3.5 w-3.5" />
                <span>{locating ? "Locating..." : "Use Current Location"}</span>
              </button>
            </div>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street address"
              className="w-full rounded-lg border border-(--border-color) bg-(--muted-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color) focus:bg-(--card-color)"
            />
          </div>

          {mapQuery && (
            <div className="overflow-hidden rounded-xl border border-(--border-color)">
              <iframe
                title="Shop Location Map"
                src={mapQuery}
                className="h-36 w-full border-0"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[13px] font-medium">City</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="w-full rounded-lg border border-(--border-color) bg-(--muted-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color) focus:bg-(--card-color)"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[13px] font-medium">State</label>
              <input
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="State"
                className="w-full rounded-lg border border-(--border-color) bg-(--muted-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color) focus:bg-(--card-color)"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium">Shop Banner Image</label>
            <input
              type="file"
              accept="image/*"
              required={!existingShop}
              onChange={(e) => setImage(e.target.files?.[0] || null)}
              className="w-full rounded-lg border border-(--border-color) bg-(--muted-color) px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-(--primary-color) file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-white"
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
              {loading ? "Saving..." : "Save Shop"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
