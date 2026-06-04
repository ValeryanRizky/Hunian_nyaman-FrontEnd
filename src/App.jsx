import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./Login/login";
import Register from "./Register/register";
import Dashboard from "./Dashboard";
import DetailProperty from "./Detail/DetailProperty";
import KostPage from "./KostPage/KostPage";
import PrivateRoute from "./PrivateRoute";
import { NotificationProvider } from "./Notification/NotificationContext";
import Settings from "./setting/Settings";
import AddResidence from "./residance/AddResidance";
import MyProperties from "./property/MyProperties";
import BookingPage from "./Booking/BookingPage";
import OwnerBookings from "./Booking/OwnerBookings";
import MyBookings from "./Booking/MyBookings";
import ApartmentsPage from "./AppartementPage/ApartmentsPage";
import MyRatings from "./MyRatings/MyRatings";

export default function App() {
  return (
    <NotificationProvider>
      <Router>
        <Routes>
          {/* Halaman publik (tanpa login) */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Halaman private (harus login) */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />

          <Route
            path="/detail-property/:type/:id"
            element={
              <PrivateRoute>
                <DetailProperty />
              </PrivateRoute>
            }
          />

          <Route
            path="/Kost"
            element={
              <PrivateRoute>
                <KostPage />
              </PrivateRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <PrivateRoute>
                <Settings />
              </PrivateRoute>
            }
          />

          <Route
            path="/AddResidence"
            element={
              <PrivateRoute>
                <AddResidence />
              </PrivateRoute>
            }
          />

          <Route
            path="/my-properties"
            element={
              <PrivateRoute>
                <MyProperties />
              </PrivateRoute>
            }
          />

          <Route
            path="/booking/:id"
            element={
              <PrivateRoute>
                <BookingPage />
              </PrivateRoute>
            }
          />

          <Route
            path="/my-bookings"
            element={
              <PrivateRoute>
                <MyBookings />
              </PrivateRoute>
            }
          />

          <Route
            path="/owner-bookings"
            element={
              <PrivateRoute>
                <OwnerBookings />
              </PrivateRoute>
            }
          />
          <Route
            path="/Apartement"
            element={
              <PrivateRoute>
                <ApartmentsPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/Ratings"
            element={
              <PrivateRoute>
                <MyRatings />
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
    </NotificationProvider>
  );
}