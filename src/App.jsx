import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CheckIn from "./pages/CheckIn";
import CheckOut from "./pages/CheckOut";
import History from "./pages/History";
import ChangePassword from "./pages/ChangePassword";
import Layout from "./components/Layout";

// Admin Pages
import AdminLayout from "./components/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminAttendance from "./pages/admin/AdminAttendance";
import AdminReports from "./pages/admin/AdminReports";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminQR from "./pages/admin/AdminQR";

function App() {
  return (
    <Router>
      <Routes>
        {/* ===== PUBLIC ROUTES ===== */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ===== USER ROUTES (TIDAK DIUBAH) ===== */}
        <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/checkin" element={<Layout><CheckIn /></Layout>} />
        <Route path="/checkout" element={<Layout><CheckOut /></Layout>} />
        <Route path="/history" element={<Layout><History /></Layout>} />
        <Route path="/change-password" element={<Layout><ChangePassword /></Layout>} />

        {/* ===== ADMIN ROUTES (BARU) ===== */}
        <Route path="/admin" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
        <Route path="/admin/users" element={<AdminLayout><AdminUsers /></AdminLayout>} />
        <Route path="/admin/attendance" element={<AdminLayout><AdminAttendance /></AdminLayout>} />
        <Route path="/admin/reports" element={<AdminLayout><AdminReports /></AdminLayout>} />
        <Route path="/admin/settings" element={<AdminLayout><AdminSettings /></AdminLayout>} />
        <Route path="/admin/qr" element={<AdminLayout><AdminQR /></AdminLayout>} />
      </Routes>
    </Router>
  );
}

export default App;