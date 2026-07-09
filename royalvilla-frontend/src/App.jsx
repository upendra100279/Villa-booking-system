import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { ProtectedRoute, AdminRoute } from "./components/RouteGuards";

import Home from "./pages/Home";
import VillaList from "./pages/VillaList";
import VillaDetail from "./pages/VillaDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyBookings from "./pages/MyBookings";
import NotFound from "./pages/NotFound";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminVillas from "./pages/admin/AdminVillas";
import AdminAmenities from "./pages/admin/AdminAmenities";
import AdminBookings from "./pages/admin/AdminBookings";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-parchment-100">
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#14302a",
            color: "#f6f1e7",
            fontFamily: "Inter, sans-serif",
            fontSize: "14px",
          },
        }}
      />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/villas" element={<VillaList />} />
          <Route path="/villas/:id" element={<VillaDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          >
            <Route index element={<AdminVillas />} />
            <Route path="villas" element={<AdminVillas />} />
            <Route path="amenities" element={<AdminAmenities />} />
            <Route path="bookings" element={<AdminBookings />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
