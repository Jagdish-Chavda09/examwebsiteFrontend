import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import ProtectedRoute from "./components/ProtectedRoute";
import Signup from "./components/auth/Signup";
import EmailVerification from "./components/auth/EmailVerification";
import Login from "./components/auth/Login";
import Dashboard from "./components/page/Dashboard";
import ForgotPassword from "./components/auth/ForgotPassword";
import Newpassword from "./components/auth/Newpassword";
import Profile from "./components/page/Profile";
import TakeExam from "./components/page/TakeExam";
import ExamResult from "./components/page/ExamResult";
import AdminLogin from "./components/admin/auth/AdminLogin";
import AdminSignup from "./components/admin/auth/AdminSignup";
import AdminEmailVerification from "./components/admin/auth/AdminEmailVerification";
import AdminForgotPassword from "./components/admin/auth/AdminForgotPassword";
import AdminNewPassword from "./components/admin/auth/AdminNewPassword";
import AdminProtectedRoute from "./components/admin/AdminProtectedRoute";
import AdminDashboard from "./components/admin/page/AdminDashboard";
import AdminSubjects from "./components/admin/page/AdminSubjects";
import AdminExams from "./components/admin/page/AdminExams";

export default function App() {
  return (
    <BrowserRouter>
      <Toaster richColors position="bottom-center" />

      <Routes>
        {/* User Public Routes */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/emailverification" element={<EmailVerification />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgotpassword" element={<ForgotPassword />} />
        <Route path="/newpassword" element={<Newpassword />} />

        {/* Admin Public Routes */}
        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/signup" element={<AdminSignup />} />
        <Route path="/admin/emailverification" element={<AdminEmailVerification />} />
        <Route path="/admin/email-verification" element={<AdminEmailVerification />} />
        <Route path="/admin/forgotpassword" element={<AdminForgotPassword />} />
        <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
        <Route path="/admin/newpassword" element={<AdminNewPassword />} />
        <Route path="/admin/new-password" element={<AdminNewPassword />} />

        {/* Admin Protected Routes */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/subjects" element={<AdminSubjects />} />
          <Route path="/admin/exams" element={<AdminExams />} />
        </Route>

        {/* Student Protected Routes Wrapper */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/exam/:examId" element={<TakeExam />} />
          <Route path="/exam/result/:submissionId" element={<ExamResult />} />
        </Route>

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
