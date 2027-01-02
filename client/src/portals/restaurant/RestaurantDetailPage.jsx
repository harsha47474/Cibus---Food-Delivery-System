import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Store } from "lucide-react";
import {
  useGetRestaurantByIdQuery,
  useToggleRestaurantPauseMutation,
} from "../../app/api/baseApi";

export default function RestaurantDetailPage() {
  const { id } = useParams();
  const { data, isLoading, isError } = useGetRestaurantByIdQuery(id);
  const [togglePause, { isLoading: isToggling }] =
    useToggleRestaurantPauseMutation();

  if (isLoading) {
    return <p className="text-sm text-(--muted-text)">Loading details...</p>;
  }

  if (isError || !data?.data?.restaurant) {
    return (
      <p className="text-sm text-(--error-color)">
        Unable to load restaurant details.
      </p>
    );
  }

  const r = data.data.restaurant;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/owner/restaurants"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-(--border-color) bg-(--card-color) text-xs font-medium hover:bg-(--bg-color) mb-3"
          >
            <ArrowLeft size={14} />
            Back
          </Link>
          <h1 className="text-2xl font-bold tracking-tight">{r.name}</h1>
          <p className="text-sm text-(--muted-text)">
            {r.cuisineTypes?.join(", ") || "No cuisines listed"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isToggling}
            onClick={() => togglePause({ id: r._id, isPaused: !r.isPaused })}
            className="px-4 py-2 rounded-lg border border-(--border-color) bg-(--card-color) text-sm font-medium hover:bg-(--bg-color)"
          >
            {r.isPaused ? "Resume orders" : "Pause orders"}
          </button>
          <Link
            to={`/owner/restaurants/${r._id}/edit`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-(--primary-color) text-sm font-semibold text-white hover:bg-(--primary-hover)"
          >
            <Pencil size={14} />
            Edit
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-(--border-color) bg-(--card-color) p-6 space-y-5">
        {r.images?.[0] ? (
          <img
            src={r.images[0]}
            alt={r.name}
            className="w-full max-h-64 object-cover rounded-xl border border-(--border-color)"
          />
        ) : (
          <div className="w-full h-40 rounded-xl bg-(--muted-color) flex items-center justify-center text-(--primary-color)">
            <Store size={32} />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-(--muted-text)">Approval Status</p>
            <p className="font-semibold">{r.approvalStatus}</p>
          </div>
          <div>
            <p className="text-xs text-(--muted-text)">Order Availability</p>
            <p className="font-semibold">
              {r.isPaused ? "Paused" : "Accepting orders"}
            </p>
          </div>
          <div>
            <p className="text-xs text-(--muted-text)">Contact Phone</p>
            <p className="font-medium">{r.phone}</p>
          </div>
          <div>
            <p className="text-xs text-(--muted-text)">Contact Email</p>
            <p className="font-medium">{r.email || "—"}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs text-(--muted-text)">Address</p>
            <p className="font-medium">
              {r.address?.line1}, {r.address?.city}, {r.address?.state}{" "}
              {r.address?.postalCode}
            </p>
          </div>
          {r.description && (
            <div className="sm:col-span-2">
              <p className="text-xs text-(--muted-text)">Description</p>
              <p className="text-(--fg-color)">{r.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
