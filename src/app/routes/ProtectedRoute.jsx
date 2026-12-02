import { Navigate, useLocation } from "react-router-dom";
import { auth } from "../../admin/admin/lib/adminApi";

/**
 * Redirects to /admin/login when not signed in and remembers where the user
 * was headed. NOTE: this is UX only. Real protection must be enforced by the
 * .NET API ([Authorize] + JWT / cookie) on every admin endpoint.
 */
export default function ProtectedRoute({ children }) {
  const location = useLocation();

  if (!auth.isLoggedIn()) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }
  return children;
}
