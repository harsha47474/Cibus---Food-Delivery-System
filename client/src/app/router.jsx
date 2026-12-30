import { Routes, Route, Link } from "react-router-dom";
import { useGetHealthQuery } from "./api/baseApi";

function HealthLanding() {
  const { data, isLoading, isError } = useGetHealthQuery();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-6">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Cibus — Phase 2 Foundation</h1>
          <p className="text-sm text-slate-500 mt-1">
            React + Vite + Tailwind + Redux Toolkit + RTK Query
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-100 text-sm space-y-1">
          <div className="font-semibold text-slate-700">Backend Health Check</div>
          {isLoading && <p className="text-slate-500">Connecting to /api/health...</p>}
          {isError && (
            <p className="text-red-600 font-medium">
              Unable to reach backend. Ensure server is running on port 8080.
            </p>
          )}
          {data?.data && (
            <div className="text-emerald-700 space-y-0.5">
              <p>Server: {data.data.server}</p>
              <p>Database: {data.data.database}</p>
              <p>Environment: {data.data.environment}</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <Link to="/customer" className="p-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-center font-medium">
            Customer Portal
          </Link>
          <Link to="/owner" className="p-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-center font-medium">
            Restaurant Portal
          </Link>
          <Link to="/delivery" className="p-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-center font-medium">
            Delivery Portal
          </Link>
          <Link to="/admin" className="p-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-center font-medium">
            Admin Portal
          </Link>
        </div>
      </div>
    </div>
  );
}

function PortalPlaceholder({ title }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="text-sm text-slate-500 mt-1">Route namespace ready for upcoming phases.</p>
      <Link to="/" className="mt-4 text-sm text-blue-600 hover:underline">
        Back to Home
      </Link>
    </div>
  );
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HealthLanding />} />
      <Route path="/customer/*" element={<PortalPlaceholder title="Customer Portal" />} />
      <Route path="/owner/*" element={<PortalPlaceholder title="Restaurant Owner Portal" />} />
      <Route path="/delivery/*" element={<PortalPlaceholder title="Delivery Partner Portal" />} />
      <Route path="/admin/*" element={<PortalPlaceholder title="Admin Portal" />} />
      <Route path="*" element={<PortalPlaceholder title="404 — Page Not Found" />} />
    </Routes>
  );
}
