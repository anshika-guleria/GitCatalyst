import { Route, Routes } from "react-router-dom";

import AnalyticsPage from "@/pages/dashboard/AnalyticsPage";
import ComparePage from "@/pages/dashboard/ComparePage";
import DashboardLayout from "@/layouts/DashboardLayout";
import OverviewPage from "@/pages/dashboard/OverviewPage";
import ProfilePage from "@/pages/dashboard/ProfilePage";
import SettingsPage from "@/pages/dashboard/SettingsPage";
import WidgetsPage from "@/pages/dashboard/WidgetsPage";
import LoginPage from "@/pages/auth/LoginPage";
import SignupPage from "@/pages/SignupPage";
import Home from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/auth/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route element={<DashboardLayout />}>
        <Route path="/overview" element={<OverviewPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/widgets" element={<WidgetsPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
