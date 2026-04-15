import ProfilePage from './pages/ProfilePage.jsx';
import ProgressExplorer from "./pages/ProgressExplorer.jsx";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AuthLayout from "./layouts/AuthLayout.jsx";
import RootLayout from "./layouts/RootLayout.jsx";
import ProtectedRoute from "./components/common/ProtectedRoute.jsx";

import LoginPage from "./pages/LoginPage.jsx";
import ForgotPasswordPage from "./pages/ForgotPasswordPage.jsx";
import VerifyOTPPage from "./pages/VerifyOTPPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import CompanyPage from "./pages/CompanyPage.jsx";
import ProgramPage from "./pages/ProgramPage.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import UploadFeedbackPage from "./pages/UploadFeedbackPage.jsx";
import AdminUploadFeedbackPage from "./pages/admin/AdminUploadFeedbackPage.jsx";
import AdminStudentsPage from "./pages/admin/AdminStudentsPage.jsx";
import AdminProgramsPage from "./pages/admin/AdminProgramsPage.jsx";
import SolvedProblemsPage from "./pages/SolvedProblemsPage";
import Selections from "./pages/Selections.jsx";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage.jsx";
import AdminMockTestsPage from "./pages/admin/AdminMockTestsPage.jsx";
import MockTestsPage from "./pages/MockTestsPage.jsx";
import TakeMockTestPage from "./pages/TakeMockTestPage.jsx";
import { Toaster } from "react-hot-toast";

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" reverseOrder={false} />
      <Routes>


        {/* Auth pages */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/verify-otp" element={<VerifyOTPPage />} />
        </Route>

        {/* Protected pages */}
        <Route element={<ProtectedRoute />}>
          <Route element={<RootLayout />}>

            <Route path="/" element={<HomePage />} />
            <Route path="/companies/:companyId" element={<CompanyPage />} />
            <Route path="/upload-feedback" element={<UploadFeedbackPage />} />
            <Route path="/admin/upload-feedback" element={<AdminUploadFeedbackPage />} />
            <Route path="/admin/students" element={<AdminStudentsPage />} />
            <Route path="/admin/programs" element={<AdminProgramsPage />} />
            <Route path="/admin/mock-tests" element={<AdminMockTestsPage />} />
            <Route path="/admin/settings" element={<AdminSettingsPage />} />
            <Route path="/programs/:progId" element={<ProgramPage />} />

            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/selections" element={<Selections />} />

            <Route path="/progress" element={<ProgressExplorer />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/solved" element={<SolvedProblemsPage />} />
            <Route path="/mock-tests" element={<MockTestsPage />} />
            <Route path="/mock-tests/:testId/take" element={<TakeMockTestPage />} />

          </Route>
        </Route>

        {/* fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}