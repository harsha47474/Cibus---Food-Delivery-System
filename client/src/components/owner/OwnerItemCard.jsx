import React from "react";
import { Pencil } from "lucide-react";

export default function OwnerItemCard({ item, onEdit }) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-(--border-color) bg-(--card-color) transition-shadow hover:shadow-md">
      <div className="relative h-44 w-full overflow-hidden bg-(--muted-color)">
        <img
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-medium text-white ${
            item.foodType === "veg" ? "bg-(--primary-color)" : "bg-red-600"
          }`}
        >
          {item.foodType === "veg" ? "Pure veg" : "Non-veg"}
        </span>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-(--fg-color)">{item.name}</h3>
            <p className="mt-0.5 text-xs text-(--fg-color)/60">
              {item.category}
            </p>
          </div>
          <span className="text-sm font-semibold text-(--primary-color)">
            ₹{item.price}
          </span>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="flex cursor-pointer items-center gap-1.5 rounded-full border border-(--border-color) bg-(--muted-color) px-3 py-1 text-xs font-medium text-(--fg-color) transition-colors hover:border-(--primary-color)"
          >
            <Pencil className="h-3.5 w-3.5 text-(--primary-color)" />
            <span>Edit</span>
          </button>
        </div>
      </div>
    </div>
  );
}
