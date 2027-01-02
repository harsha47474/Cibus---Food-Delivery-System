import { Link } from "react-router-dom";
import { Store, CheckCircle2, PauseCircle, Plus, Pencil } from "lucide-react";
import { useGetMyRestaurantsQuery } from "../../app/api/baseApi";

const APPROVAL_STYLES = {
  APPROVED: "bg-emerald-50 text-(--success-color)",
  PENDING: "bg-amber-50 text-(--warning-color)",
  REJECTED: "bg-red-50 text-(--error-color)",
  SUSPENDED: "bg-red-50 text-(--error-color)",
};

export default function OwnerDashboardPage() {
  const { data, isLoading, isError } = useGetMyRestaurantsQuery();
  const restaurants = data?.data?.restaurants || [];

  const totalCount = restaurants.length;
  const acceptingCount = restaurants.filter(
    (r) => r.approvalStatus === "APPROVED" && !r.isPaused
  ).length;
  const pausedCount = restaurants.filter((r) => r.isPaused).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-(--primary-color)">
            Restaurant Owner
          </p>
          <h1 className="text-2xl font-bold tracking-tight">Restaurant dashboard</h1>
          <p className="text-sm text-(--muted-text)">
            Manage your restaurants, approval status, and order availability.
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

      {/* Hero Banner */}
      <div className="rounded-2xl bg-(--brand-dark) text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2 max-w-md">
          <p className="text-xs font-semibold uppercase tracking-wider text-(--muted-color)">
            Your Restaurants
          </p>
          <h2 className="text-xl font-bold">Ready for the next order?</h2>
          <p className="text-sm text-white/80">
            See which locations are accepting orders and manage each listing from one place.
          </p>
        </div>
        <Link
          to="/owner/restaurants"
          className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-(--fg-color) hover:bg-(--muted-color) transition"
        >
          My Restaurants →
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-(--border-color) bg-(--card-color) p-4">
          <div className="w-8 h-8 rounded-lg bg-(--muted-color) text-(--primary-color) flex items-center justify-center mb-3">
            <Store size={16} />
          </div>
          <p className="text-2xl font-bold">{totalCount}</p>
          <p className="text-xs text-(--muted-text)">Restaurants</p>
        </div>
        <div className="rounded-xl border border-(--border-color) bg-(--card-color) p-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-(--success-color) flex items-center justify-center mb-3">
            <CheckCircle2 size={16} />
          </div>
          <p className="text-2xl font-bold">{acceptingCount}</p>
          <p className="text-xs text-(--muted-text)">Accepting orders</p>
        </div>
        <div className="rounded-xl border border-(--border-color) bg-(--card-color) p-4">
          <div className="w-8 h-8 rounded-lg bg-amber-50 text-(--warning-color) flex items-center justify-center mb-3">
            <PauseCircle size={16} />
          </div>
          <p className="text-2xl font-bold">{pausedCount}</p>
          <p className="text-xs text-(--muted-text)">Paused</p>
        </div>
      </div>

      {/* Restaurants Table */}
      <div className="rounded-xl border border-(--border-color) bg-(--card-color) overflow-hidden">
        <div className="px-5 py-4 border-b border-(--border-color) flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold">Your restaurants</h3>
            <p className="text-xs text-(--muted-text)">
              Approval and order availability by location.
            </p>
          </div>
          <Link
            to="/owner/restaurants"
            className="text-xs font-medium text-(--primary-color) hover:underline"
          >
            View all →
          </Link>
        </div>

        {isLoading && (
          <p className="p-6 text-sm text-(--muted-text)">Loading restaurants...</p>
        )}
        {isError && (
          <p className="p-6 text-sm text-(--error-color)">
            Failed to load restaurants.
          </p>
        )}
        {!isLoading && !isError && restaurants.length === 0 && (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm text-(--muted-text)">
              You haven&apos;t created any restaurants yet.
            </p>
            <Link
              to="/owner/restaurants/new"
              className="inline-block text-sm font-medium text-(--primary-color) hover:underline"
            >
              Create your first restaurant →
            </Link>
          </div>
        )}

        {restaurants.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-(--muted-color) text-xs font-semibold text-(--fg-color)">
                <tr>
                  <th className="px-5 py-3">Restaurant</th>
                  <th className="px-5 py-3">Approval</th>
                  <th className="px-5 py-3">Availability</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border-color)">
                {restaurants.slice(0, 5).map((r) => (
                  <tr key={r._id} className="hover:bg-(--bg-color)/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {r.images?.[0] ? (
                          <img
                            src={r.images[0]}
                            alt={r.name}
                            className="w-10 h-10 rounded-lg object-cover border border-(--border-color)"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-(--muted-color) flex items-center justify-center text-(--primary-color)">
                            <Store size={16} />
                          </div>
                        )}
                        <div>
                          <p className="font-medium">{r.name}</p>
                          <p className="text-xs text-(--muted-text)">
                            {r.cuisineTypes?.join(", ") || r.address?.city}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          APPROVAL_STYLES[r.approvalStatus] || ""
                        }`}
                      >
                        {r.approvalStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          r.isPaused
                            ? "bg-amber-50 text-(--warning-color)"
                            : "bg-emerald-50 text-(--success-color)"
                        }`}
                      >
                        {r.isPaused ? "Paused" : "Accepting orders"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <Link
                        to={`/owner/restaurants/${r._id}`}
                        className="inline-block px-3 py-1 rounded-lg border border-(--border-color) text-xs font-medium hover:bg-(--bg-color)"
                      >
                        View
                      </Link>
                      <Link
                        to={`/owner/restaurants/${r._id}/edit`}
                        className="inline-flex items-center px-2.5 py-1 rounded-lg border border-(--border-color) text-xs font-medium hover:bg-(--bg-color)"
                      >
                        <Pencil size={12} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
