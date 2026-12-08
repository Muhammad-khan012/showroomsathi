import React, { Suspense } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from './components/ui/Toast';
import { AuthProvider } from './components/auth/AuthContext';
import { AuthGuard } from './components/auth/AuthGuard';
import { ShellLayout } from './components/layout/ShellLayout';
import { ErrorBoundary } from './components/errors/ErrorBoundary';
import { ErrorPage } from './pages/errors/ErrorPage';

// Pages
const LandingPage = React.lazy(() => import('./pages/public/LandingPage'));
const LoginPage = React.lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = React.lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = React.lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = React.lazy(() => import('./pages/auth/ResetPasswordPage'));
const PublicCarPage = React.lazy(() => import('./pages/public/PublicCarPage'));

// Auth pages
const DashboardPage = React.lazy(() => import('./pages/dashboard/DashboardPage'));
const InventoryPage = React.lazy(() => import('./pages/inventory/InventoryPage'));
const LeadsPage = React.lazy(() => import('./pages/leads/LeadsPage'));
const SalesPage = React.lazy(() => import('./pages/sales/SalesPage'));
const PurchasesPage = React.lazy(() => import('./pages/purchases/PurchasesPage'));
const InstallmentsPage = React.lazy(() => import('./pages/installments/InstallmentsPage'));
const ReportsPage = React.lazy(() => import('./pages/reports/ReportsPage'));
const SettingsPage = React.lazy(() => import('./pages/settings/SettingsPage'));
const DocumentsPage = React.lazy(() => import('./pages/documents/DocumentsPage'));
const PaymentsPage = React.lazy(() => import('./pages/payments/PaymentsPage'));
const ChequesPage = React.lazy(() => import('./pages/cheques/ChequesPage'));
const ExpensesPage = React.lazy(() => import('./pages/expenses/ExpensesPage'));
const StaffPage = React.lazy(() => import('./pages/staff/StaffPage'));
const BrokersPage = React.lazy(() => import('./pages/brokers/BrokersPage'));
const NotificationsPage = React.lazy(() => import('./pages/notifications/NotificationsPage'));
const AuditPage = React.lazy(() => import('./pages/audit/AuditPage'));

// Error pages
const NotFoundPage = React.lazy(() => import('./pages/errors/NotFoundPage'));
const ForbiddenPage = React.lazy(() => import('./pages/errors/ForbiddenPage'));

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <ErrorBoundary>
              <div className="antialiased text-text">
                <Suspense fallback={<div className="min-h-screen bg-surface p-6" />}>
                  <Routes>
                    {/* Public routes */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
                    <Route path="/c/:publicId" element={<PublicCarPage />} />

                    {/* Error routes */}
                    <Route path="404" element={<NotFoundPage />} />
                    <Route path="error" element={<ErrorPage />} />
                    <Route path="*" element={<Navigate to="/404" replace />} />

                    {/* Protected routes */}
                    <Route element={<AuthGuard />}>
                      <Route element={<ShellLayout />}>
                        <Route path="dashboard" element={<DashboardPage />} />
                        <Route path="inventory" element={<InventoryPage />} />
                        <Route path="leads" element={<LeadsPage />} />
                        <Route path="sales" element={<SalesPage />} />
                        <Route path="purchases" element={<PurchasesPage />} />
                        <Route path="installments" element={<InstallmentsPage />} />
                        <Route path="payments" element={<PaymentsPage />} />
                        <Route path="cheques" element={<ChequesPage />} />
                        <Route path="expenses" element={<ExpensesPage />} />
                        <Route path="documents" element={<DocumentsPage />} />
                        <Route path="staff" element={<StaffPage />} />
                        <Route path="brokers" element={<BrokersPage />} />
                        <Route path="notifications" element={<NotificationsPage />} />
                        <Route path="audit-log" element={<AuditPage />} />
                        <Route path="reports" element={<ReportsPage />} />
                        <Route path="settings" element={<SettingsPage />} />
                      </Route>
                      <Route path="403" element={<ForbiddenPage />} />
                    </Route>
                  </Routes>
                </Suspense>
              </div>
            </ErrorBoundary>
          </Router>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
