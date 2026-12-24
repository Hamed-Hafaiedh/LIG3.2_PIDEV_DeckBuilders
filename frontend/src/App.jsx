import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/common/ProtectedRoute";
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import ForgotPassword from "./pages/ForgotPassword";
import AdminDashboard from "./pages/AdminDashboard";
import DeveloperDashboard from "./pages/DeveloperDashboard";
import DeveloperProfileEditor from "./pages/DeveloperProfileEditor";
import OrganizationDashboard from "./pages/OrganizationDashboard";
import OrganizationProfile from "./pages/OrganizationProfile";
import OrganizationFeed from "./pages/OrganizationFeed";
import OrganizationDeveloperSearch from "./pages/OrganizationDeveloperSearch";
import OrganizationTalents from "./pages/OrganizationTalents";
import OrganizationPostes from "./pages/OrganizationPostes";
import OrganizationPosteDetail from "./pages/OrganizationPosteDetail";
import ProfessionalProfile from "./pages/ProfessionalProfile";
import PostsList from "./pages/PostsList";
import PostDetail from "./pages/PostDetail";

const Unauthorized = () => (
  <div className="grid min-h-screen place-items-center bg-slate-50 px-4 text-center">
    <div>
      <h1 className="text-2xl font-bold text-brand-900">
        Accès non autorisé
      </h1>
      <p className="mt-2 text-slate-500">
        Vous n'avez pas les droits pour accéder à cette page.
      </p>
      <a
        className="mt-5 inline-block rounded-xl bg-brand-800 px-4 py-3 text-sm font-bold text-white"
        href="/login"
      >
        Retour à la connexion
      </a>
    </div>
  </div>
);

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route element={<ProtectedRoute requiredRole="developer" />}>
          <Route
            path="/dashboard/developer"
            element={<DeveloperDashboard />}
          />
          <Route
            path="/dashboard/developer/modifier"
            element={<DeveloperProfileEditor />}
          />
          <Route
            path="/dashboard/developer/profil"
            element={<ProfessionalProfile />}
          />
          <Route
            path="/dashboard/developer/postes"
            element={<PostsList />}
          />
          <Route
            path="/dashboard/developer/postes/:id"
            element={<PostDetail />}
          />
        </Route>

        <Route element={<ProtectedRoute requiredRole="organization" />}>
          <Route
            path="/dashboard/organization"
            element={<OrganizationDashboard />}
          />
          <Route
            path="/dashboard/organization/profil"
            element={<OrganizationProfile />}
          />
          <Route
            path="/dashboard/organization/postes"
            element={<OrganizationPostes />}
          />
          <Route
            path="/dashboard/organization/feed"
            element={<OrganizationFeed />}
          />
          <Route
            path="/dashboard/organization/developpeurs/recherche"
            element={<OrganizationDeveloperSearch />}
          />
          <Route
            path="/dashboard/organization/talents"
            element={<OrganizationTalents />}
          />
          <Route
            path="/dashboard/organization/postes/:posteId"
            element={<OrganizationPosteDetail />}
          />
        </Route>

        <Route element={<ProtectedRoute requiredRole="admin" />}>
          <Route
            path="/dashboard/admin"
            element={<AdminDashboard />}
          />
        </Route>

        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;