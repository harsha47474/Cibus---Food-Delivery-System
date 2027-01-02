import { useEffect } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  useGetHealthQuery,
  useRefreshSessionMutation,
  useLogoutMutation,
} from "./api/baseApi";
import SignupPage from "../features/auth/SignupPage";
import LoginPage from "../features/auth/LoginPage";
import { ProtectedRoute, RoleRoute } from "../features/auth/ProtectedRoute";
import OwnerLayout from "../portals/restaurant/OwnerLayout";
import OwnerDashboardPage from "../portals/restaurant/OwnerDashboardPage";
import MyRestaurantsPage from "../portals/restaurant/MyRestaurantsPage";
import RestaurantFormPage from "../portals/restaurant/RestaurantFormPage";
import RestaurantDetailPage from "../portals/restaurant/RestaurantDetailPage";
import MenuManagementPage from "../portals/restaurant/MenuManagementPage";
import OwnerOrdersPage from "../portals/restaurant/OwnerOrdersPage";
import OwnerOrderDetailPage from "../portals/restaurant/OwnerOrderDetailPage";
import {
  setCredentials,
  clearCredentials,
} from "../features/auth/authSlice";

function HealthLanding() {
  const { data, isLoading, isError } = useGetHealthQuery();

  return (
    <div className="min-h-screen bg-(--bg-color) text-(--fg-color) flex flex-col items-center justify-center p-6">
      <div className="max-w-lg w-full bg-(--card-color) rounded-2xl shadow-sm border border-(--border-color) p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-(--primary-color)">
            Cibus — Phase 3 Complete
          </h1>
          <p className="text-sm text-(--muted-text) mt-1">
            React + Vite + Tailwind + Redux Toolkit + RTK Query
          </p>
        </div>

        <div className="p-4 rounded-xl bg-(--muted-color) text-sm space-y-1">
          <div className="font-semibold text-(--fg-color)">Backend Health Check</div>
          {isLoading && <p className="text-(--muted-text)">Connecting to /api/health...</p>}
          {isError && (
            <p className="text-(--error-color) font-medium">
              Unable to reach backend. Ensure server is running on port 8080.
            </p>
          )}
          {data?.data && (
            <div className="text-(--success-color) space-y-0.5">
              <p>Server: {data.data.server}</p>
              <p>Database: {data.data.database}</p>
              <p>Environment: {data.data.environment}</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <Link
            to="/login"
            className="p-3 rounded-lg bg-(--primary-color) text-white hover:bg-(--primary-hover) text-center font-medium"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="p-3 rounded-lg border border-(--border-color) hover:bg-(--muted-color) text-center font-medium"
          >
            Register
          </Link>
          <Link
            to="/customer"
            className="p-3 rounded-lg border border-(--border-color) hover:bg-(--muted-color) text-center font-medium"
          >
            Customer Portal
          </Link>
          <Link
            to="/owner"
            className="p-3 rounded-lg border border-(--border-color) hover:bg-(--muted-color) text-center font-medium"
          >
            Restaurant Portal
          </Link>
          <Link
            to="/delivery"
            className="p-3 rounded-lg border border-(--border-color) hover:bg-(--muted-color) text-center font-medium"
          >
            Delivery Portal
          </Link>
          <Link
            to="/admin"
            className="p-3 rounded-lg border border-(--border-color) hover:bg-(--muted-color) text-center font-medium"
          >
            Admin Portal
          </Link>
        </div>
      </div>
    </div>
  );
}

function PortalPlaceholder({ title }) {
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

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-(--bg-color) text-(--fg-color)">
      <h1 className="text-xl font-semibold">{title}</h1>
      {user && (
        <p className="text-sm text-(--muted-text) mt-1">
          Signed in as {user.name} ({user.role})
        </p>
      )}
      <div className="mt-4 flex gap-4">
        <Link to="/" className="text-sm text-(--primary-color) hover:underline">
          Back to Home
        </Link>
        {user && (
          <button
            type="button"
            onClick={handleLogout}
            className="text-sm text-(--error-color) hover:underline"
          >
            Logout
          </button>
        )}
      </div>
    </div>
  );
}

export function AppRouter() {
  const dispatch = useDispatch();
  const [refreshSession] = useRefreshSessionMutation();

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const res = await refreshSession().unwrap();
        dispatch(
          setCredentials({
            user: res.data.user,
            accessToken: res.data.accessToken,
          })
        );
      } catch {
        dispatch(clearCredentials());
      }
    };
    restoreSession();
  }, [dispatch, refreshSession]);

  return (
    <Routes>
      <Route path="/" element={<HealthLanding />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={["CUSTOMER"]} />}>
          <Route
            path="/customer/*"
            element={<PortalPlaceholder title="Customer Portal" />}
          />
        </Route>

        <Route element={<RoleRoute allowedRoles={["OWNER"]} />}>
          <Route path="/owner" element={<OwnerLayout />}>
            <Route index element={<OwnerDashboardPage />} />
            <Route path="restaurants" element={<MyRestaurantsPage />} />
            <Route path="restaurants/new" element={<RestaurantFormPage />} />
            <Route path="restaurants/:id" element={<RestaurantDetailPage />} />
            <Route path="restaurants/:id/edit" element={<RestaurantFormPage />} />
            <Route path="menu" element={<MenuManagementPage />} />
            <Route path="orders" element={<OwnerOrdersPage />} />
            <Route path="orders/:orderId" element={<OwnerOrderDetailPage />} />
          </Route>
        </Route>

        <Route element={<RoleRoute allowedRoles={["DELIVERY"]} />}>
          <Route
            path="/delivery/*"
            element={<PortalPlaceholder title="Delivery Partner Portal" />}
          />
        </Route>

        <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
          <Route
            path="/admin/*"
            element={<PortalPlaceholder title="Admin Portal" />}
          />
        </Route>
      </Route>

      <Route path="*" element={<PortalPlaceholder title="404 — Page Not Found" />} />
    </Routes>
  );
}
