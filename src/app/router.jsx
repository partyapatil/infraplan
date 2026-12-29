import { Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";

import MainLayout from "./layout/MainLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import PageLoader from "../components/common/PageLoader";
import RouteError from "../components/common/RouteError";
import {
  HomePage, AboutPage, ContractorsPage, HydraulicLabPage, ToolBox, ContactPage,
  PublicationsPage, SalesPartnerPage, PhysicalModelStudiesPage, ProjectPostersPage,
  NotFoundPage, Careers, AdminLayout, AdminLogin, AdminProjects, AdminPublications,
  AdminMasters, AdminPosters, AdminPosterEditor, Contactform,
} from "./lazyPages";
import AdminJobs from "../admin/admin/AdminJobs";
import ProjectsMapPage from "../pages/ProjectsMapPage";

/** Wrap a lazy element so every route shows a fallback while its chunk loads. */
const withSuspense = (element) => (
  <Suspense fallback={<PageLoader />}>{element}</Suspense>
);

/** Old URL -> new URL, so old links and bookmarks keep working. */
const redirects = [
  ["/contract", "/engineering-contractors"],
  ["/hydrolic", "/hydraulic-laboratory"],
  ["/physical-model-studies", "/hydraulic-laboratory/projects"],
  ["/hydrolicpublications", "/hydraulic-laboratory/publications"],
  ["/publications", "/hydraulic-laboratory/publications"],
  ["/toolbox", "/aquentra"],
].map(([path, to]) => ({ path, element: <Navigate to={to} replace /> }));

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    errorElement: <RouteError />,
    children: [
      { path: "/", element: withSuspense(<HomePage />) },
      { path: "/about", element: withSuspense(<AboutPage />) },
      { path: "/engineering-contractors", element: withSuspense(<ContractorsPage />) },

      // Hydraulic Laboratory
      { path: "/hydraulic-laboratory", element: withSuspense(<HydraulicLabPage />) },
      { path: "/hydraulic-laboratory/projects", element: withSuspense(<PhysicalModelStudiesPage />) },
      { path: "/hydraulic-laboratory/publications", element: withSuspense(<PublicationsPage />) },
      { path: "/project-posters/:id", element: withSuspense(<ProjectPostersPage />) },

      { path: "/aquentra", element: withSuspense(<ToolBox />) },
      { path: "/careers", element: withSuspense(<Careers />) },
      { path: "/contact", element: withSuspense(<ContactPage />) },
      { path: "/contactform", element: withSuspense(<Contactform />) },
      { path: "/sales", element: withSuspense(<SalesPartnerPage />) },
      { path: "/projects-map", element: <ProjectsMapPage /> },

      ...redirects,

      // Any unknown URL -> 404 (keeps Header/Footer)
      { path: "*", element: withSuspense(<NotFoundPage />) },
    ],
  },

  // Admin: outside MainLayout, so no public Header/Footer
  { path: "/admin/login", element: withSuspense(<AdminLogin />), errorElement: <RouteError /> },
  {
    path: "/admin",
    errorElement: <RouteError />,
    element: (
      <ProtectedRoute>
        {withSuspense(<AdminLayout />)}
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="projects" replace /> },
      { path: "projects", element: withSuspense(<AdminProjects />) },
      { path: "publications", element: withSuspense(<AdminPublications />) },
      { path: "masters", element: withSuspense(<AdminMasters />) },
      { path: "posters", element: withSuspense(<AdminPosters />) },
      { path: "posters/new", element: withSuspense(<AdminPosterEditor />) },
      { path: "posters/:id/edit", element: withSuspense(<AdminPosterEditor />) },
      { path: "jobs", element: withSuspense(<AdminJobs />) },
    ],
  },
]);

export default router;