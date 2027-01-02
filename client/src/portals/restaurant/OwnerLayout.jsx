import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { LayoutDashboard, Store, UtensilsCrossed, ShoppingBag, LogOut } from "lucide-react";
import { useLogoutMutation } from "../../app/api/baseApi";
import { clearCredentials } from "../../features/auth/authSlice";

export default function OwnerLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logout().unwrap();
    } finally {
      dispatch(clearCredentials());
      navigate("/login", { replace: true });
    }
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? "bg-(--muted-color) text-(--primary-color)"
        : "text-(--fg-color) hover:bg-(--bg-color)"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-(--bg-color) text-(--fg-color)">
      {/* Top Bar */}
      <header className="h-14 border-b border-(--border-color) bg-(--card-color) px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-(--primary-color) text-white flex items-center justify-center">
            <UtensilsCrossed size={16} />
          </div>
          <span className="text-lg font-bold tracking-tight">cibus.</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-(--muted-color) text-(--primary-color) text-xs font-medium">
            Restaurant Owner portal
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs font-medium text-(--muted-text) hover:text-(--error-color)"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-6 py-6 flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <aside className="w-full md:w-60 shrink-0">
          <div className="rounded-xl border border-(--border-color) bg-(--card-color) p-4 space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-(--border-color)">
              <div className="w-9 h-9 rounded-lg bg-(--muted-color) text-(--primary-color) flex items-center justify-center">
                <Store size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">Owner workspace</p>
                <p className="text-xs text-(--muted-text) truncate">
                  {user?.name || "Cibus Partners"}
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-(--muted-text) mb-2">
                Workspace
              </p>
              <NavLink to="/owner" end className={navClass}>
                <LayoutDashboard size={16} />
                Dashboard
              </NavLink>
              <NavLink to="/owner/restaurants" className={navClass}>
                <Store size={16} />
                My Restaurants
              </NavLink>
              <NavLink to="/owner/orders" className={navClass}>
                <ShoppingBag size={16} />
                Orders
              </NavLink>
            </div>

            <div className="space-y-1">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-(--muted-text) mb-2">
                Management
              </p>
              <NavLink to="/owner/menu" className={navClass}>
                <UtensilsCrossed size={16} />
                Menu
              </NavLink>
            </div>
          </div>
        </aside>

        {/* Page Content */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-(--border-color) bg-(--card-color) px-6 py-3 text-xs text-(--muted-text)">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span>
            <strong className="text-(--fg-color)">cibus.</strong> · Good food, closer.
          </span>
          <span>Owner Portal · Step 4.1</span>
        </div>
      </footer>
    </div>
  );
}
