import { Link } from "react-router-dom";
import { Plus, Store, Pencil } from "lucide-react";
import {
  useGetMyRestaurantsQuery,
  useToggleRestaurantPauseMutation,
} from "../../app/api/baseApi";

export default function MyRestaurantsPage() {
  const { data, isLoading, isError } = useGetMyRestaurantsQuery();
  const [togglePause, { isLoading: isToggling }] =
    useToggleRestaurantPauseMutation();

  const restaurants = data?.data?.restaurants || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Restaurants</h1>
          <p className="text-sm text-(--muted-text)">
            All restaurant locations owned by your account.
          </p>
        </div>
        <Link
          to="/owner/restaurants/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-(--primary-color) px-4 py-2 text-sm font-semibold text-white hover:bg-(--primary-hover) transition"
        >
          <Plus size={16} />
          Create restaurant
        </Link>
      </div>

      {isLoading && <p className="text-sm text-(--muted-text)">Loading...</p>}
      {isError && (
        <p className="text-sm text-(--error-color)">Failed to load restaurants.</p>
      )}

      {!isLoading && restaurants.length === 0 && (
        <div className="rounded-xl border border-(--border-color) bg-(--card-color) p-8 text-center">
          <p className="text-sm text-(--muted-text)">No restaurants found.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {restaurants.map((r) => (
          <div
            key={r._id}
            className="rounded-xl border border-(--border-color) bg-(--card-color) p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              {r.images?.[0] ? (
                <img
                  src={r.images[0]}
                  alt={r.name}
                  className="w-14 h-14 rounded-xl object-cover border border-(--border-color)"
                />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-(--muted-color) text-(--primary-color) flex items-center justify-center shrink-0">
                  <Store size={22} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-base truncate">{r.name}</h2>
                <p className="text-xs text-(--muted-text) truncate">
                  {r.cuisineTypes?.join(", ") || "No cuisines listed"}
                </p>
                <p className="text-xs text-(--muted-text) mt-1 truncate">
                  {r.address?.line1}, {r.address?.city}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-(--border-color)">
              <div className="flex items-center gap-2 text-xs font-medium">
                <span className="px-2.5 py-0.5 rounded-full bg-(--muted-color) text-(--primary-color)">
                  {r.approvalStatus}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full ${
                    r.isPaused
                      ? "bg-amber-50 text-(--warning-color)"
                      : "bg-emerald-50 text-(--success-color)"
                  }`}
                >
                  {r.isPaused ? "Paused" : "Accepting orders"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isToggling}
                  onClick={() =>
                    togglePause({ id: r._id, isPaused: !r.isPaused })
                  }
                  className="px-2.5 py-1 rounded-lg border border-(--border-color) text-xs font-medium hover:bg-(--bg-color)"
                >
                  {r.isPaused ? "Resume" : "Pause"}
                </button>
                <Link
                  to={`/owner/restaurants/${r._id}`}
                  className="px-2.5 py-1 rounded-lg border border-(--border-color) text-xs font-medium hover:bg-(--bg-color)"
                >
                  View
                </Link>
                <Link
                  to={`/owner/restaurants/${r._id}/edit`}
                  className="p-1.5 rounded-lg border border-(--border-color) hover:bg-(--bg-color)"
                >
                  <Pencil size={12} />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
