import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";

import SplashPage from "@/pages/SplashPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import NotFound from "@/pages/NotFound";
import PlaceholderPage from "@/pages/PlaceholderPage";

import WorkerLayout from "@/layouts/WorkerLayout";
import WorkerHome from "@/pages/worker/WorkerHome";

import CustomerLayout from "@/layouts/CustomerLayout";
import CustomerHome from "@/pages/customer/CustomerHome";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<SplashPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Worker Routes */}
            <Route
              path="/worker"
              element={
                <ProtectedRoute requiredRole="worker">
                  <WorkerLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<WorkerHome />} />
              <Route path="jobs" element={<PlaceholderPage title="Jobs" />} />
              <Route path="earnings" element={<PlaceholderPage title="Earnings" />} />
              <Route path="profile" element={<PlaceholderPage title="Profile" />} />
            </Route>

            {/* Customer Routes */}
            <Route
              path="/customer"
              element={
                <ProtectedRoute requiredRole="customer">
                  <CustomerLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<CustomerHome />} />
              <Route path="book" element={<PlaceholderPage title="Book Service" />} />
              <Route path="bookings" element={<PlaceholderPage title="My Bookings" />} />
              <Route path="profile" element={<PlaceholderPage title="Profile" />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
