import { Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";

import MainLayout from "./layout/MainLayout";
import ProtectedRoute from "./routes/ProtectedRoute";
import PageLoader from "../components/common/PageLoader";
import RouteError from "../components/common/RouteError";
import {
  HomePage, AboutPage, ContractorsPage, HydraulicLabPage, ToolBox, ContactPage,
  PublicationsPage, SalesPartnerPage, PhysicalModelStudiesPage, ProjectPostersPage,
  NotFoundPage,Careers, AdminLayout, AdminLogin, AdminProjects, AdminPublications,
  AdminMasters, AdminPosters, AdminPosterEditor,Contactform
} from "./lazyPages";
import AdminJobs from "../admin/admin/AdminJobs";
// import ContactSection from "../pages/ContactSection";
import ContactSection from "../pages/ContactPage";
import ProjectsMapPage from "../pages/ProjectsMapPage";

/** Wrap a lazy element so every route shows a fallback while its chunk loads. */
const withSuspense = (element) => (
  <Suspense fallback={<PageLoader />}>{element}</Suspense>
);

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    errorElement: <RouteError />,
    children: [
      { path: "/", element: withSuspense(<HomePage />) },
      { path: "/about", element: withSuspense(<AboutPage />) },
      { path: "/contract", element: withSuspense(<ContractorsPage />) },
      { path: "/hydrolic", element: withSuspense(<HydraulicLabPage />) },
      { path: "/toolbox", element: withSuspense(<ToolBox />) },
      { path: "/contact", element: withSuspense(<ContactPage />) },
      { path: "/contactform", element: withSuspense(<Contactform />) },
      
      { path: "/publications", element: withSuspense(<PublicationsPage />) },
      { path: "/hydrolicpublications", element: withSuspense(<PublicationsPage />) },
      { path: "/sales", element: withSuspense(<SalesPartnerPage />) },
      { path: "/physical-model-studies", element: withSuspense(<PhysicalModelStudiesPage />) },
      { path: "/project-posters/:id", element: withSuspense(<ProjectPostersPage />) },
{ path: "/careers", element: withSuspense(<Careers />) },
{ path: "/careers", element: withSuspense(<Careers />) },
      // Any unknown URL -> 404 (keeps Header/Footer)
      { path: "/projects-map", element: <ProjectsMapPage /> },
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
      { path: "jobs", element: withSuspense(<AdminJobs />) },
      { path: "jobs", element: withSuspense(<AdminJobs />) },
      { path: "posters/new", element: withSuspense(<AdminPosterEditor />) },
      { path: "posters/:id/edit", element: withSuspense(<AdminPosterEditor />) },
    ],
  },
]);

export default router;
