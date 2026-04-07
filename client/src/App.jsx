import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import ThemeLoader from './components/ThemeLoader.jsx';

// Public pages
import Home       from './pages/Home.jsx';
import Projects   from './pages/Projects.jsx';
import Pricing    from './pages/Pricing.jsx';
import Calculator from './pages/Calculator.jsx';
import Contact    from './pages/Contact.jsx';

// Admin pages
import AdminLogin     from './admin/AdminLogin.jsx';
import AdminDashboard from './admin/AdminDashboard.jsx';
import AdminProjects  from './admin/AdminProjects.jsx';
import AdminLeads     from './admin/AdminLeads.jsx';
import AdminContent   from './admin/AdminContent.jsx';
import AdminTheme     from './admin/AdminTheme.jsx';
import AdminLayout    from './admin/AdminLayout.jsx';

function ProtectedRoute({ children }) {
  const { isAdmin } = useAuth();
  return isAdmin ? children : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeLoader />
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/"           element={<Home />} />
          <Route path="/projects"   element={<Projects />} />
          <Route path="/pricing"    element={<Pricing />} />
          <Route path="/calculator" element={<Calculator />} />
          <Route path="/contact"    element={<Contact />} />

          {/* Admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={
            <ProtectedRoute><AdminLayout /></ProtectedRoute>
          }>
            <Route index            element={<AdminDashboard />} />
            <Route path="projects"  element={<AdminProjects />} />
            <Route path="leads"     element={<AdminLeads />} />
            <Route path="content"   element={<AdminContent />} />
            <Route path="theme"     element={<AdminTheme />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
