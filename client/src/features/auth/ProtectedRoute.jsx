import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import { ClipLoader } from "react-spinners";

export const getRoleHomePath = (role) => {
  switch (role) {
    case "CUSTOMER":
      return "/customer";
    case "OWNER":
      return "/owner";
    case "DELIVERY":
      return "/delivery";
    case "ADMIN":
      return "/admin";
    default:
      return "/login";
  }
};

export function ProtectedRoute() {
  const { user, isAuthReady } = useSelector((state) => state.auth);

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-(--bg-color)">
        <ClipLoader size={28} color="#BD3A29" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

export function RoleRoute({ allowedRoles }) {
  const { user } = useSelector((state) => state.auth);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <Outlet />;
}
