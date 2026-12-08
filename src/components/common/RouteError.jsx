
import {
  isRouteErrorResponse,
  Link,
  useRouteError,
} from "react-router-dom";

export default function RouteError() {
  const error = useRouteError();

  const is404 =
    isRouteErrorResponse(error) && error.status === 404;

  const errorMessage =
    error?.message ||
    error?.statusText ||
    "Unknown error";

  const isChunkError =
    /dynamically imported module|Loading chunk|Failed to fetch/i.test(
      errorMessage
    );

  if (import.meta.env.DEV) {
    console.error("Route Error Details:", error);
  }

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold text-slate-900">
        {is404
          ? "Page not found"
          : isChunkError
          ? "A new version is available"
          : "Something went wrong"}
      </h1>

      <p className="max-w-md text-slate-600">
        {isChunkError
          ? "Please reload the page to get the latest version."
          : "We hit an unexpected problem. Please try again."}
      </p>

      {import.meta.env.DEV && (
        <pre className="max-w-full overflow-auto rounded-lg bg-slate-100 p-4 text-left text-sm text-red-600">
          {errorMessage}
        </pre>
      )}

      <div className="flex gap-3">
        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          Reload
        </button>

        <Link
          to="/"
          className="rounded-lg border border-slate-300 px-4 py-2"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
