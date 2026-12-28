import React, { useState } from "react";
import { Search, ShoppingCart, User, LogOut, MapPin } from "lucide-react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { serverUrl } from "../App";
import { setUserData } from "../redux/userSlice";
import useGetCity from "../hooks/useGetCity";

export default function Navbar() {
  const dispatch = useDispatch();
  useGetCity();
  const { userData, city } = useSelector((state) => state.user);
  const [search, setSearch] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = async () => {
    try {
      await axios.get(`${serverUrl}/api/auth/signout`, {
        withCredentials: true,
      });
    } catch (error) {
      console.log(error);
    } finally {
      setShowProfileMenu(false);
      dispatch(setUserData(null));
    }
  };

  return (
    <header className="w-full border-b border-(--border-color) bg-(--card-color)">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:flex-nowrap md:gap-6">
        {/* Logo */}
        <span className="text-2xl font-extrabold tracking-tight text-(--primary-color)">
          Cibus
        </span>

        {/* Zomato-style unified Location + Search bar */}
        <div className="order-last flex w-full items-center rounded-xl border border-(--border-color) bg-(--card-color) px-3 py-2 shadow-xs md:order-none md:max-w-xl md:flex-1">
          <div className="flex items-center gap-1.5 border-r border-(--border-color) pr-3 text-sm text-(--fg-color)">
            <MapPin className="h-4 w-4 shrink-0 text-(--primary-color)" />
            <span className="max-w-28 truncate font-medium">
              {city || "Locating..."}
            </span>
          </div>

          <div className="flex flex-1 items-center gap-2 pl-3">
            <Search className="h-4 w-4 shrink-0 text-(--fg-color)/45" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for restaurant, cuisine or a dish"
              className="w-full bg-transparent text-sm text-(--fg-color) outline-none placeholder:text-(--fg-color)/45"
            />
          </div>
        </div>

        {/* Right: My Orders (Cart) + Profile */}
        <div className="relative flex items-center gap-3">
          <button
            type="button"
            className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-(--fg-color) transition-colors hover:bg-(--muted-color)"
          >
            <ShoppingCart className="h-4 w-4 text-(--primary-color)" />
            <span className="hidden md:inline">My Orders</span>
          </button>

          <button
            type="button"
            onClick={() => setShowProfileMenu((prev) => !prev)}
            aria-label="Profile"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-(--border-color) bg-(--muted-color) text-(--fg-color) transition-colors hover:border-(--primary-color)"
          >
            <User className="h-4 w-4 text-(--primary-color)" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-12 z-20 w-48 rounded-xl border border-(--border-color) bg-(--card-color) p-3 shadow-md">
              <p className="truncate text-sm font-medium text-(--fg-color)">
                {userData?.fullName || "User"}
              </p>
              <hr className="my-2 border-(--border-color)" />
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-(--muted-color)"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
