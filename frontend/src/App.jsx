import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import PrivateRoute from './components/PrivateRoute.jsx';
import AppShell from './shared/layouts/AppShell.jsx';
import ErrorBoundary from './shared/components/ErrorBoundary.jsx';
import NotFoundPage from './shared/components/NotFoundPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

// Route-level code splitting. AnalyticsPage pulls in Recharts (which itself
// pulls in D3 internals) — bundling it eagerly pushed the main chunk past
// 800KB. Lazy-loading every feature page means the initial load only ships
// what's needed for whichever route the user actually lands on; Analytics'
// heavier dependency tree only downloads when someone visits /analytics.
const DashboardPage = lazy(() => import('./features/dashboard/DashboardPage.jsx'));
const UploadPage = lazy(() => import('./features/documents/UploadDocumentPage.jsx'));
const DocumentsPage = lazy(() => import('./features/documents/DocumentsPage.jsx'));
const EmergencyProfilePage = lazy(() => import('./features/emergency/EmergencyProfilePage.jsx'));
const PublicMedicalIdPage = lazy(() => import('./features/emergency/PublicMedicalIdPage.jsx'));
const MedicinesPage = lazy(() => import('./features/medicines/MedicinesPage.jsx'));
const AppointmentsPage = lazy(() => import('./features/appointments/AppointmentsPage.jsx'));
const AnalyticsPage = lazy(() => import('./features/analytics/AnalyticsPage.jsx'));
const SecuritySettingsPage = lazy(() => import('./features/security/SecuritySettingsPage.jsx'));
const DocumentDetailPage = lazy(() => import('./pages/DocumentDetailPage.jsx'));
const FamilyPage = lazy(() => import('./features/family/FamilyPage.jsx'));
const SharedDocumentPage = lazy(() => import('./pages/SharedDocumentPage.jsx'));

const RouteLoader = () => (
  <div className="flex items-center justify-center py-24">
    <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
  </div>
);

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            {/* Public routes render standalone — LoginPage/RegisterPage carry their
                own branding via AuthLayout, and the two share-link viewer pages
                have their own minimal wordmark. A shared Navbar here would be
                redundant on top of AuthLayout's full-height panel. */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/shared/:token" element={<SharedDocumentPage />} />
            <Route path="/emergency/:token" element={<PublicMedicalIdPage />} />

            {/* Authenticated routes get the full Sidebar/Topbar shell */}
            <Route element={<PrivateRoute />}>
              <Route element={<AppShell />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/documents" element={<DocumentsPage />} />
                <Route path="/documents/:id" element={<DocumentDetailPage />} />
                <Route path="/upload" element={<UploadPage />} />
                <Route path="/family" element={<FamilyPage />} />
                <Route path="/emergency" element={<EmergencyProfilePage />} />
                <Route path="/medicines" element={<MedicinesPage />} />
                <Route path="/appointments" element={<AppointmentsPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/security" element={<SecuritySettingsPage />} />
              </Route>
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
