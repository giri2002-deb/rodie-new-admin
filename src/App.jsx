import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';

// Shared Page Imports
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Tracking from './pages/shared/Tracking';
import Profile from './pages/shared/Profile';
import EditProfile from './pages/shared/EditProfile';
import Verification from './pages/shared/Verification';
import Settings from './pages/shared/Settings';
import Notifications from './pages/shared/Notifications';
import Messages from './pages/shared/Messages';

// Sender Page Imports
import SenderDashboard from './pages/sender/Dashboard';
import SendPackage from './pages/sender/SendPackage';
import OrderDetails from './pages/sender/OrderDetails';

// Traveler Page Imports
import TravelerDashboard from './pages/traveler/Dashboard';
import AvailablePackages from './pages/traveler/AvailablePackages';
import PostRoute from './pages/traveler/PostRoute';
import Deliveries from './pages/traveler/Deliveries';
import ActiveDelivery from './pages/traveler/ActiveDelivery';

// Admin Page Imports
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminOrders from './pages/admin/AdminOrders';
import AdminTravelers from './pages/admin/AdminTravelers';
import AdminApplications from './pages/admin/AdminApplications';
import AdminDeliveries from './pages/admin/AdminDeliveries';
import AdminPayments from './pages/admin/AdminPayments';

// Layout & Core Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';

// Route Guard Wrappers
function AuthGuard({ children }) {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  return children;
}

function RoleGuard({ children, allowedRoles }) {
  const { currentRole } = useApp();
  if (!allowedRoles.includes(currentRole)) {
    return <Navigate to={currentRole === 'ADMIN' ? '/admin' : currentRole === 'TRAVELER' ? '/traveler' : '/dashboard'} replace />;
  }
  return children;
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
                {/* Available for both Senders and Travelers */}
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
                <AvailablePackages />
              </AuthGuard>
            } />
            <Route path="/traveler/package/:id" element={
              <AuthGuard>
                <AvailablePackages />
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
