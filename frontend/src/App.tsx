import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { Layout, ProtectedRoute } from './components/Layout';
import DashboardPage from './pages/Dashboard';
import HabitsPage from './pages/Habits';
import StudyPage from './pages/Study';
import FocusPage from './pages/Focus';
import CalendarPage, { TimelinePage } from './pages/Calendar';
import AnalyticsPage from './pages/Analytics';
import CoachPage from './pages/Coach';
import PlannerPage from './pages/Planner';
import GardenPage, { AchievementsPage } from './pages/Garden';
import GoalsPage from './pages/Goals';
import FriendsPage from './pages/Friends';
import SettingsPage from './pages/Settings';
import { LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage } from './pages/Auth';

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/habits" element={<HabitsPage />} />
                <Route path="/study" element={<StudyPage />} />
                <Route path="/focus" element={<FocusPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/timeline" element={<TimelinePage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/coach" element={<CoachPage />} />
                <Route path="/planner" element={<PlannerPage />} />
                <Route path="/garden" element={<GardenPage />} />
                <Route path="/goals" element={<GoalsPage />} />
                <Route path="/achievements" element={<AchievementsPage />} />
                <Route path="/friends" element={<FriendsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Route>
            <Route path="*" element={<LoginPage />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}
