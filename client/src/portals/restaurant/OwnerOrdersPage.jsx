import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  useGetMyRestaurantsQuery,
  useGetRestaurantOrdersQuery,
  useAcceptOrderMutation,
  useRejectOrderMutation,
  usePrepareOrderMutation,
  useReadyOrderMutation,
} from "../../app/api/baseApi";

const formatPaise = (p) => `₹${(Number(p || 0) / 100).toFixed(2)}`;

export default function OwnerOrdersPage() {
  const { data: restData } = useGetMyRestaurantsQuery();
  const restaurants = restData?.data?.restaurants || [];

  const [restaurantId, setRestaurantId] = useState("");
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    if (!restaurantId && restaurants.length > 0) {
      setRestaurantId(restaurants[0]._id);
    }
  }, [restaurants, restaurantId]);

  const { data, isLoading } = useGetRestaurantOrdersQuery(
    { restaurantId, status, from, to },
    { skip: !restaurantId }
  );
  const orders = data?.data?.orders || [];

  const [acceptOrder] = useAcceptOrderMutation();
  const [rejectOrder] = useRejectOrderMutation();
  const [prepareOrder] = usePrepareOrderMutation();
  const [readyOrder] = useReadyOrderMutation();

  const handleReject = async (orderId) => {
    const reason = window.prompt("Enter rejection reason:");
    if (reason && reason.trim()) {
      await rejectOrder({ orderId, reason: reason.trim() });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Restaurant orders</h1>
        <p className="text-sm text-(--muted-text)">
          View incoming orders, update preparation status, and browse order history.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={restaurantId}
          onChange={(e) => setRestaurantId(e.target.value)}
          className="rounded-lg border border-(--border-color) bg-(--card-color) px-3 py-2 text-sm"
        >
          {restaurants.map((r) => (
            <option key={r._id} value={r._id}>
              {r.name}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-(--border-color) bg-(--card-color) px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="PLACED">PLACED</option>
          <option value="ACCEPTED">ACCEPTED</option>
          <option value="PREPARING">PREPARING</option>
          <option value="READY">READY</option>
          <option value="DELIVERED">DELIVERED</option>
          <option value="REJECTED">REJECTED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>

        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="rounded-lg border border-(--border-color) bg-(--card-color) px-3 py-2 text-sm"
        />
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="rounded-lg border border-(--border-color) bg-(--card-color) px-3 py-2 text-sm"
        />
      </div>

      {/* Orders Table */}
      <div className="rounded-xl border border-(--border-color) bg-(--card-color) overflow-hidden">
        {isLoading ? (
          <p className="p-6 text-sm text-(--muted-text)">Loading orders...</p>
        ) : orders.length === 0 ? (
          <p className="p-8 text-center text-sm text-(--muted-text)">
            No orders found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-(--muted-color) text-xs font-semibold">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--border-color)">
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="px-5 py-3.5">
                      <p className="font-medium">{o.customerId?.name || "Customer"}</p>
                      <p className="text-xs text-(--muted-text)">
                        {o.paymentMethod} · {o.paymentStatus}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-(--muted-text)">
                      {o.items?.length || 0} items
                    </td>
                    <td className="px-5 py-3.5 font-medium">
                      {formatPaise(o.pricing?.total)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-(--muted-color) text-(--primary-color) text-xs font-medium">
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      {o.orderStatus === "PLACED" && (
                        <>
                          <button
                            type="button"
                            onClick={() => acceptOrder(o._id)}
                            className="px-2.5 py-1 rounded-lg bg-(--primary-color) text-white text-xs font-medium"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(o._id)}
                            className="px-2.5 py-1 rounded-lg border border-(--border-color) text-(--error-color) text-xs font-medium"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {o.orderStatus === "ACCEPTED" && (
                        <button
                          type="button"
                          onClick={() => prepareOrder(o._id)}
                          className="px-2.5 py-1 rounded-lg bg-(--primary-color) text-white text-xs font-medium"
                        >
                          Start Preparing
                        </button>
                      )}
                      {o.orderStatus === "PREPARING" && (
                        <button
                          type="button"
                          onClick={() => readyOrder(o._id)}
                          className="px-2.5 py-1 rounded-lg bg-(--success-color) text-white text-xs font-medium"
                        >
                          Mark Ready
                        </button>
                      )}
                      <Link
                        to={`/owner/orders/${o._id}`}
                        className="inline-block px-2.5 py-1 rounded-lg border border-(--border-color) text-xs font-medium"
                      >
                        View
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
