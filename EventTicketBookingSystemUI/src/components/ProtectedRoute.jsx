
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const location = useLocation();

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // Not logged in
  if (!token) {
    const loginPath = allowedRoles.includes("ADMIN")
      ? "/admin/login"
      : "/login";

    return (
      <Navigate
        to={loginPath}
        state={{ from: location }}
        replace
      />
    );
  }

  // Logged in, but wrong role
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    if (role === "ADMIN") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (role === "USER") {
      return <Navigate to="/user/dashboard" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return children;
}
