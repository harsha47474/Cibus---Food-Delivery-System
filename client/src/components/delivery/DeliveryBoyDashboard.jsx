import React from "react";

export default function DeliveryBoyDashboard({ userData }) {
  return (
    <div className="mx-auto mt-8 max-w-5xl px-4">
      <div className="rounded-[10px] border border-(--border-color) bg-(--card-color) p-6">
        <h2 className="text-xl font-semibold text-(--fg-color)">
          Delivery Dashboard
          {userData?.fullName ? ` — ${userData.fullName}` : ""}
        </h2>
        <p className="mt-1 text-sm text-(--fg-color)/65">
          View assigned deliveries, pickup locations, and order status.
        </p>
      </div>
    </div>
  );
}
