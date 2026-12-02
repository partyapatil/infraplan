import { RouterProvider } from "react-router-dom";

import router from "./app/router";
import ErrorBoundary from "./components/common/ErrorBoundary";

/**
 * Application root.
 * Global providers live here (React Query, theme, toasts, auth context...),
 * so main.jsx stays a bare mount point and router.jsx stays routes-only.
 */
export default function App() {
  return (
    <ErrorBoundary>
      {/* <QueryClientProvider client={queryClient}> */}
      <RouterProvider router={router} />
      {/* </QueryClientProvider> */}
    </ErrorBoundary>
  );
}
