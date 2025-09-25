import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import BottomNavigation from "./components/BottomNavigation";
import TopNavigation from "./components/TopNavigation";
import ChatBot from "./components/ChatBot";
import HomePage from "./pages/HomePage";
import ReportIssuePage from "./pages/ReportIssuePage";
import ProfilePage from "./pages/ProfilePage";
import NotificationsPage from "./pages/NotificationsPage";
import RewardsPage from "./pages/RewardsPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              
              {/* Protected routes */}
              <Route path="/" element={
                <ProtectedRoute>
                  <TopNavigation />
                  <div className="mx-auto md:max-w-screen-lg">
                    <HomePage />
                  </div>
                  <BottomNavigation />
                  <ChatBot />
                </ProtectedRoute>
              } />
              <Route path="/report" element={
                <ProtectedRoute>
                  <TopNavigation />
                  <div className="mx-auto md:max-w-screen-lg">
                    <ReportIssuePage />
                  </div>
                  <BottomNavigation />
                  <ChatBot />
                </ProtectedRoute>
              } />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <TopNavigation />
                  <div className="mx-auto md:max-w-screen-lg">
                    <ProfilePage />
                  </div>
                  <BottomNavigation />
                  <ChatBot />
                </ProtectedRoute>
              } />
              <Route path="/notifications" element={
                <ProtectedRoute>
                  <TopNavigation />
                  <div className="mx-auto md:max-w-screen-lg">
                    <NotificationsPage />
                  </div>
                  <BottomNavigation />
                  <ChatBot />
                </ProtectedRoute>
              } />
              <Route path="/rewards" element={
                <ProtectedRoute>
                  <TopNavigation />
                  <div className="mx-auto md:max-w-screen-lg">
                    <RewardsPage />
                  </div>
                  <BottomNavigation />
                  <ChatBot />
                </ProtectedRoute>
              } />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
