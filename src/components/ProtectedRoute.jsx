import { Navigate, Outlet, useLocation } from "react-router-dom";

export default function ProtectedRoute() {
  const location = useLocation();
  const token = localStorage.getItem("token");

  if (!token) {
    // Redirect to login while preserving the current location they tried to visit
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Render the protected page/child routes
  return <Outlet />;
}
