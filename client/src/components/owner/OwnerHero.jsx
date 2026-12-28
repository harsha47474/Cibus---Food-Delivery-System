import React from "react";
import { Store, Plus, MapPin, Pencil } from "lucide-react";

export default function OwnerHero({
  shop,
  city,
  onOpenShopModal,
  onOpenItemModal,
}) {
  return (
    <section className="w-full bg-[#EAF4EA] border-b border-(--border-color)">
      <div className="mx-auto max-w-5xl px-4 py-10 md:py-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-(--primary-color)">
          {shop
            ? `MANAGING KITCHEN • ${shop.city?.toUpperCase() || city?.toUpperCase() || "YOUR CITY"}`
            : `OWNER DASHBOARD • ${city?.toUpperCase() || "GET STARTED"}`}
        </p>

        <div className="mt-2 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-(--fg-color) md:text-4xl">
              {shop ? shop.name : "Set up your kitchen on Cibus"}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-(--fg-color)/70">
              {shop ? (
                <>
                  <MapPin className="h-4 w-4 text-(--primary-color)" />
                  <span>
                    {shop.address}, {shop.city}, {shop.state}
                  </span>
                </>
              ) : (
                "Create your shop profile and start adding dishes to your menu."
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenShopModal}
              className="flex cursor-pointer items-center gap-2 rounded-full border border-(--border-color) bg-(--card-color) px-4 py-2 text-sm font-medium text-(--fg-color) shadow-xs transition-colors hover:border-(--primary-color)"
            >
              {shop ? (
                <>
                  <Pencil className="h-4 w-4 text-(--primary-color)" />
                  <span>Edit Shop</span>
                </>
              ) : (
                <>
                  <Store className="h-4 w-4 text-(--primary-color)" />
                  <span>Create Shop</span>
                </>
              )}
            </button>

            {shop && (
              <button
                type="button"
                onClick={onOpenItemModal}
                className="flex cursor-pointer items-center gap-2 rounded-full bg-(--primary-color) px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-(--primary-hover)"
              >
                <Plus className="h-4 w-4" />
                <span>Add Item</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
