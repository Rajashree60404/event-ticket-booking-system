import { Routes, Route, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import UserLogin from "./user/UserLogin";
import Register from "./pages/Register";
import AdminLogin from "./admin/AdminLogin";
import UserDashboard from "./user/UserDashboard";
import AdminDashboard from "./admin/Dashboard";
import EventDetails from "./user/EventDetails";
import MyBookings from "./user/MyBookings";
import EventForm from "./admin/EventForm";

import adminService from "./services/adminService";

// Loads the selected event before opening the edit form
function EditEventPage() {
  const { id } = useParams();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-events"],
    queryFn: adminService.getEvents,
  });

  const events = Array.isArray(data) ? data : data?.content || data?.data || [];

  const selectedEvent = events.find((event) => String(event.id) === String(id));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 p-10 text-center text-white">
        Loading event details...
      </div>
    );
  }

  if (isError || !selectedEvent) {
    return (
      <div className="min-h-screen bg-slate-950 p-10 text-center text-white">
        <h2 className="text-xl font-bold">
          {isError ? "Unable to load event" : "Event not found"}
        </h2>
        <p className="mt-2 text-gray-400">
          Please return to the admin dashboard and try again.
        </p>
      </div>
    );
  }

  return <EventForm initialEvent={selectedEvent} />;
}

function App() {
  return (
    <>
      <Navbar />
    
      <Routes>
        {/* Common home page */}
        <Route path="/" element={<Home />} />

        {/* Authentication */}
        <Route path="/login" element={<UserLogin />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        
        {/* User dashboard */}
        <Route
          path="/user/dashboard"
          element={
            <ProtectedRoute allowedRoles={["USER"]}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin dashboard */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* User event details */}
        <Route
          path="/events/:id"
          element={
            <ProtectedRoute allowedRoles={["USER"]}>
              <EventDetails />
            </ProtectedRoute>
          }
        />

        {/* User booking history */}
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute allowedRoles={["USER"]}>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        {/* Admin create event */}
        <Route
          path="/admin/events/create"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <EventForm />
            </ProtectedRoute>
          }
        />

        {/* Admin edit event */}
        <Route
          path="/admin/events/edit/:id"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <EditEventPage />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Footer />} />
      </Routes>

    </>
  );
}

export default App;
