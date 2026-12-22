import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';

// Shared Page Imports
import Landing from './pages/Landing.tsx';
import Login from './pages/Login.tsx';
import Signup from './pages/Signup.tsx';
import ForgotPassword from './pages/ForgotPassword.tsx';
import Tracking from './pages/shared/Tracking.tsx';
import Profile from './pages/shared/Profile.tsx';
import EditProfile from './pages/shared/EditProfile.tsx';
import Verification from './pages/shared/Verification.tsx';
import Settings from './pages/shared/Settings.tsx';
import Notifications from './pages/shared/Notifications.tsx';
import Messages from './pages/shared/Messages.tsx';

// Sender Page Imports
import SenderDashboard from './pages/sender/Dashboard.tsx';
import SendPackage from './pages/sender/SendPackage.tsx';
import OrderDetails from './pages/sender/OrderDetails.tsx';

// Traveler Page Imports
import TravelerDashboard from './pages/traveler/Dashboard.tsx';
import AvailablePackages from './pages/traveler/AvailablePackages.tsx';
import PostRoute from './pages/traveler/PostRoute.tsx';
import Deliveries from './pages/traveler/Deliveries.tsx';
import ActiveDelivery from './pages/traveler/ActiveDelivery.tsx';

// Admin Page Imports
import AdminDashboard from './pages/admin/AdminDashboard.tsx';
import AdminUsers from './pages/admin/AdminUsers.tsx';
import AdminOrders from './pages/admin/AdminOrders.tsx';
import AdminTravelers from './pages/admin/AdminTravelers.tsx';
import AdminVerifications from './pages/admin/AdminVerifications.tsx';
import AdminApplications from './pages/admin/AdminApplications.tsx';
import AdminDeliveries from './pages/admin/AdminDeliveries.tsx';
import AdminPayments from './pages/admin/AdminPayments.tsx';
import AdminApiList from './pages/admin/AdminApiList.tsx';

// Super Admin Page Imports
import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard.tsx';
import SuperAdminUsers from './pages/superadmin/SuperAdminUsers.tsx';
import SuperAdminAdmins from './pages/superadmin/SuperAdminAdmins.tsx';

// Layout & Core Components
import Header from './components/Header.tsx';
import Sidebar from './components/Sidebar.tsx';
import BottomNav from './components/BottomNav.tsx';

// Route Guard Wrappers
function AuthGuard({ children }: { children: React.ReactNode }) {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: string[];
}

function RoleGuard({ children, allowedRoles }: RoleGuardProps) {
  const { currentRole } = useApp();
  if (!allowedRoles.includes(currentRole)) {
    return <Navigate to={currentRole === 'SUPER_ADMIN' ? '/super-admin' : currentRole === 'ADMIN' ? '/admin' : currentRole === 'TRAVELER' ? '/traveler' : '/dashboard'} replace />;
  }
  return <>{children}</>;
}

// Inner App Layout Manager
function AppContent() {
  const { currentUser } = useApp();
  const location = useLocation();

  // Hide layouts on authentication pages
  const isAuthPage = ['/', '/login', '/signup', '/forgot-password'].includes(location.pathname);

  if (!currentUser || isAuthPage) {
    return (
      <main className="main-content full-width">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    );
  }

  return (
    <div className="app-container">
      {/* Sidebar navigation visible on desktop viewports */}
      <Sidebar />

      <div className="main-content">
        {/* Header displays mobile navbar & desktop profile rows */}
        <Header />

        <div className="content-body">
          <Routes>
            {/* Sender Routes */}
            <Route path="/dashboard" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['SENDER']}>
                  <SenderDashboard />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/send-package" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['SENDER']}>
                  <SendPackage />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/orders" element={
              <AuthGuard>
                <SenderDashboard />
              </AuthGuard>
            } />
            <Route path="/orders/:id" element={
              <AuthGuard>
                <OrderDetails />
              </AuthGuard>
            } />

            {/* Traveler Routes */}
            <Route path="/traveler" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['TRAVELER']}>
                  <TravelerDashboard />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/traveler/post-route" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['TRAVELER']}>
                  <PostRoute />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/traveler/packages" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['TRAVELER']}>
                  <AvailablePackages />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/traveler/package/:id" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['TRAVELER']}>
                  <AvailablePackages />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/traveler/deliveries" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['TRAVELER']}>
                  <Deliveries />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/traveler/delivery/:id" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['TRAVELER']}>
                  <ActiveDelivery />
                </RoleGuard>
              </AuthGuard>
            } />

            {/* Shared Dashboard Routes */}
            <Route path="/tracking/:id" element={<AuthGuard><Tracking /></AuthGuard>} />
            <Route path="/profile" element={<AuthGuard><Profile /></AuthGuard>} />
            <Route path="/profile/edit" element={<AuthGuard><EditProfile /></AuthGuard>} />
            <Route path="/profile/verification" element={<AuthGuard><Verification /></AuthGuard>} />
            <Route path="/settings" element={<AuthGuard><Settings /></AuthGuard>} />
            <Route path="/notifications" element={<AuthGuard><Notifications /></AuthGuard>} />
            <Route path="/messages" element={<AuthGuard><Messages /></AuthGuard>} />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/admin/users" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['ADMIN']}>
                  <AdminUsers />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/admin/orders" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['ADMIN']}>
                  <AdminOrders />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/admin/travelers" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['ADMIN']}>
                  <AdminTravelers />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/admin/verifications" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['ADMIN']}>
                  <AdminVerifications />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/admin/applications" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['ADMIN']}>
                  <AdminApplications />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/admin/deliveries" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['ADMIN']}>
                  <AdminDeliveries />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/admin/payments" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['ADMIN']}>
                  <AdminPayments />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/admin/api" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['ADMIN']}>
                  <AdminApiList />
                </RoleGuard>
              </AuthGuard>
            } />

            {/* Super Admin Routes */}
            <Route path="/super-admin" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['SUPER_ADMIN']}>
                  <SuperAdminDashboard />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/super-admin/dashboard" element={<Navigate to="/super-admin" replace />} />
            <Route path="/super-admin/users" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['SUPER_ADMIN']}>
                  <SuperAdminUsers />
                </RoleGuard>
              </AuthGuard>
            } />
            <Route path="/super-admin/admins" element={
              <AuthGuard>
                <RoleGuard allowedRoles={['SUPER_ADMIN']}>
                  <SuperAdminAdmins />
                </RoleGuard>
              </AuthGuard>
            } />

            {/* Fallback to default redirect */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>

        {/* Mobile bottom tab navigation container */}
        <BottomNav />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Router>
        <AppContent />
      </Router>
    </AppProvider>
  );
}
