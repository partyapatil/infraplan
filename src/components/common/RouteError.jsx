import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";

/** Shown by the router's errorElement (render errors, failed lazy chunks, etc). */
export default function RouteError() {
  const error = useRouteError();
  const is404 = isRouteErrorResponse(error) && error.status === 404;

  // Stale deploy: an old tab requests a chunk that no longer exists
  const isChunkError = /dynamically imported module|Loading chunk/i.test(
    error?.message ?? ""
  );

  if (import.meta.env.DEV) console.error(error);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold text-slate-900">
        {is404 ? "Page not found" : isChunkError ? "A new version is available" : "Something went wrong"}
      </h1>
      <p className="max-w-md text-slate-600">
        {isChunkError
          ? "Please reload the page to get the latest version."
          : "We hit an unexpected problem. Please try again."}
      </p>
      <div className="flex gap-3">
        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Reload
        </button>
        <Link to="/" className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50">
          Go home
        </Link>
      </div>
    </div>
  );
}
