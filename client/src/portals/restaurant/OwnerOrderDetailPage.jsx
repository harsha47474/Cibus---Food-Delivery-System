import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useGetOwnerOrderByIdQuery } from "../../app/api/baseApi";

const formatPaise = (p) => `₹${(Number(p || 0) / 100).toFixed(2)}`;

export default function OwnerOrderDetailPage() {
  const { orderId } = useParams();
  const { data, isLoading, isError } = useGetOwnerOrderByIdQuery(orderId);

  if (isLoading) return <p className="text-sm text-(--muted-text)">Loading...</p>;
  if (isError || !data?.data?.order) {
    return <p className="text-sm text-(--error-color)">Order not found.</p>;
  }

  const o = data.data.order;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/owner/orders"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-(--border-color) bg-(--card-color) text-xs font-medium mb-3"
        >
          <ArrowLeft size={14} />
          Back to orders
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Order #{o._id.slice(-6)}</h1>
        <p className="text-sm text-(--muted-text)">
          Status: {o.orderStatus} · Payment: {o.paymentMethod} ({o.paymentStatus})
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-(--border-color) bg-(--card-color) p-5 space-y-2 text-sm">
          <h2 className="font-semibold">Customer</h2>
          <p>{o.customerId?.name || o.deliveryAddressSnapshot?.recipientName}</p>
          <p className="text-(--muted-text)">{o.customerId?.phone || o.deliveryAddressSnapshot?.phone}</p>
          <p className="text-(--muted-text)">
            {o.deliveryAddressSnapshot?.line1}, {o.deliveryAddressSnapshot?.city}
          </p>
        </div>

        <div className="rounded-xl border border-(--border-color) bg-(--card-color) p-5 space-y-2 text-sm">
          <h2 className="font-semibold">Pricing Breakdown</h2>
          <div className="flex justify-between"><span>Subtotal</span><span>{formatPaise(o.pricing?.subtotal)}</span></div>
          <div className="flex justify-between"><span>Delivery Fee</span><span>{formatPaise(o.pricing?.deliveryFee)}</span></div>
          <div className="flex justify-between"><span>Tax</span><span>{formatPaise(o.pricing?.tax)}</span></div>
          <div className="flex justify-between font-bold pt-2 border-t border-(--border-color)">
            <span>Total</span><span>{formatPaise(o.pricing?.total)}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-(--border-color) bg-(--card-color) p-5 space-y-3">
        <h2 className="font-semibold text-sm">Items</h2>
        <div className="divide-y divide-(--border-color) text-sm">
          {o.items?.map((item, idx) => (
            <div key={idx} className="py-2 flex justify-between">
              <span>{item.name} × {item.quantity}</span>
              <span className="font-medium">{formatPaise(item.itemTotal)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
