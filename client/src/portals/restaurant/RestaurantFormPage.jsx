import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { ClipLoader } from "react-spinners";
import {
  useCreateRestaurantMutation,
  useGetRestaurantByIdQuery,
  useUpdateRestaurantMutation,
} from "../../app/api/baseApi";
import LocationPickerMap from "../../shared/components/LocationPickerMap";

export default function RestaurantFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const { data: existingData, isLoading: isFetching } =
    useGetRestaurantByIdQuery(id, { skip: !isEdit });

  const [createRestaurant, { isLoading: isCreating }] =
    useCreateRestaurantMutation();
  const [updateRestaurant, { isLoading: isUpdating }] =
    useUpdateRestaurantMutation();

  const [name, setName] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [longitude, setLongitude] = useState("77.5946");
  const [latitude, setLatitude] = useState("12.9716");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    const r = existingData?.data?.restaurant;
    if (r) {
      setName(r.name || "");
      setCuisine((r.cuisineTypes || []).join(", "));
      setLine1(r.address?.line1 || "");
      setCity(r.address?.city || "");
      setState(r.address?.state || "");
      setPostalCode(r.address?.postalCode || "");
      setLongitude(String(r.address?.location?.coordinates?.[0] ?? 77.5946));
      setLatitude(String(r.address?.location?.coordinates?.[1] ?? 12.9716));
      setPhone(r.phone || "");
      setEmail(r.email || "");
      setDescription(r.description || "");
    }
  }, [existingData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    const formData = new FormData();
    formData.append("name", name);
    formData.append("cuisineTypes", cuisine);
    formData.append("phone", phone);
    formData.append("email", email);
    formData.append("description", description);
    formData.append(
      "address",
      JSON.stringify({
        line1,
        city,
        state,
        postalCode,
        coordinates: [Number(longitude), Number(latitude)],
      })
    );
    if (imageFile) {
      formData.append("image", imageFile);
    }

    try {
      if (isEdit) {
        await updateRestaurant({ id, formData }).unwrap();
        navigate(`/owner/restaurants/${id}`);
      } else {
        const res = await createRestaurant(formData).unwrap();
        navigate(`/owner/restaurants/${res.data.restaurant._id}`);
      }
    } catch (error) {
      setErr(error?.data?.message || "Failed to save restaurant");
    }
  };

  if (isEdit && isFetching) {
    return <p className="text-sm text-(--muted-text)">Loading restaurant...</p>;
  }

  const loading = isCreating || isUpdating;
  const approvalStatus =
    existingData?.data?.restaurant?.approvalStatus || "PENDING";

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/owner/restaurants"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-(--border-color) bg-(--card-color) text-xs font-medium hover:bg-(--bg-color) mb-3"
        >
          <ArrowLeft size={14} />
          Back
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">
          {isEdit ? "Edit Restaurant" : "Create Restaurant"}
        </h1>
        <p className="text-sm text-(--muted-text)">
          {isEdit
            ? "Update your restaurant details and cover photo."
            : "Add a location and submit its listing for review."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-5">
          <div className="rounded-xl border border-(--border-color) bg-(--card-color) p-6 space-y-4">
            <div>
              <h2 className="text-base font-semibold">Restaurant information</h2>
              <p className="text-xs text-(--muted-text)">
                Add the business and contact details for this location.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Restaurant name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ember & Dough"
                  className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Cuisine (comma separated)
                </label>
                <input
                  type="text"
                  value={cuisine}
                  onChange={(e) => setCuisine(e.target.value)}
                  placeholder="e.g. Italian, Pizza"
                  className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Street address *
              </label>
              <input
                type="text"
                required
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="e.g. 112 MG Road"
                className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Postal code *
                </label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                />
              </div>
            </div>

            <LocationPickerMap
              latitude={latitude}
              longitude={longitude}
              onChange={({ latitude: lat, longitude: lng }) => {
                setLatitude(lat);
                setLongitude(lng);
              }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">
                  Contact phone *
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  Contact email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hello@example.com"
                  className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">
                Description (Optional)
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell customers what makes your restaurant special."
                className="w-full rounded-lg border border-(--border-color) px-3 py-2 text-sm outline-none focus:border-(--primary-color)"
              />
            </div>
          </div>

          <div className="rounded-xl border border-(--border-color) bg-(--card-color) p-6 space-y-3">
            <h2 className="text-base font-semibold">Cover photo (Cloudinary)</h2>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-(--muted-text) file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-(--muted-color) file:text-(--primary-color) hover:file:bg-(--border-color)"
            />
          </div>

          {err && (
            <p className="text-xs font-medium text-(--error-color)">{err}</p>
          )}

          <div className="flex justify-end gap-3">
            <Link
              to="/owner/restaurants"
              className="px-4 py-2 rounded-lg border border-(--border-color) text-sm font-medium hover:bg-(--card-color)"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-lg bg-(--primary-color) text-sm font-semibold text-white hover:bg-(--primary-hover) disabled:opacity-60 flex items-center gap-2"
            >
              {loading ? (
                <ClipLoader size={16} color="#ffffff" />
              ) : isEdit ? (
                "Save changes"
              ) : (
                "Create restaurant"
              )}
            </button>
          </div>
        </form>

        {/* Listing Approval Card */}
        <div className="rounded-xl border border-(--border-color) bg-(--card-color) p-5 space-y-3">
          <div className="w-8 h-8 rounded-lg bg-(--muted-color) text-(--primary-color) flex items-center justify-center">
            <CheckCircle2 size={16} />
          </div>
          <h3 className="text-sm font-semibold">Listing approval</h3>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-50 text-(--warning-color) text-xs font-medium">
            • {approvalStatus}
          </span>
          <p className="text-xs text-(--muted-text) leading-relaxed">
            New restaurants start as PENDING. An admin must approve your listing
            before it can accept customer orders.
          </p>
        </div>
      </div>
    </div>
  );
}
