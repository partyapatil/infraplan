import { lazy } from "react";

// Kept in a plain .js file (no JSX) so the react-refresh lint rule
// doesn't complain about components living next to non-component exports.
// Each import() becomes its own chunk. Pages must be default exports.

/* ---------- Public pages ---------- */
export const HomePage = lazy(() => import("../pages/HomePage"));
export const AboutPage = lazy(() => import("../pages/About"));
export const ContractorsPage = lazy(() => import("../pages/ContractorsPage"));
export const HydraulicLabPage = lazy(() => import("../pages/HydraulicLabPage"));
export const ToolBox = lazy(() => import("../pages/ToolBox"));
export const ContactPage = lazy(() => import("../pages/ContactPage"));
export const PublicationsPage = lazy(() => import("../pages/Publicationspage"));
export const SalesPartnerPage = lazy(() => import("../pages/Salespartnerpage"));
export const PhysicalModelStudiesPage = lazy(() => import("../pages/PhysicalModelStudiesPage"));
export const ProjectPostersPage = lazy(() => import("../pages/ProjectPostersPage"));
export const Careers = lazy(() => import("../pages/Careers"));
export const Contactform = lazy(() => import("../pages/ContactSection"));
export const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));

/* ---------- Admin ---------- */
export const AdminLayout = lazy(() => import("../admin/admin/AdminLayout"));
export const AdminLogin = lazy(() => import("../admin/admin/AdminLogin"));
export const AdminProjects = lazy(() => import("../admin/admin/AdminProjects"));
export const AdminPublications = lazy(() => import("../admin/admin/AdminPublications"));
export const AdminMasters = lazy(() => import("../admin/admin/AdminMasters"));
export const AdminPosters = lazy(() => import("../AdminPosters"));
export const AdminPosterEditor = lazy(() => import("../admin/admin/AdminPosterEditor"));
export const AdminJobs = lazy(() => import("../admin/admin/AdminJobs"));
export const AdminJobs = lazy(() => import("../admin/admin/AdminJobs"));
