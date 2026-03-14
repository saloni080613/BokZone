import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import { ThemeProvider } from './components/theme/ThemeProvider';

import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';

import Landing from './pages/Landing';
import Library from './pages/Library';
import BookDetail from './pages/BookDetail';
import Dashboard from './pages/Dashboard';
import Reader from './pages/Reader';
import AnnotationsHub from './pages/AnnotationsHub';
import Settings from './pages/Settings';
import Upgrade from './pages/Upgrade';

export default function App() {
  return (
    <ThemeProvider defaultTheme="light">
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/signup" element={<Signup />} />

          {/* Protected Routes inside App Layout */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/library" element={<Library />} />
            <Route path="/library/:bookId" element={<BookDetail />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/annotations" element={<AnnotationsHub />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/upgrade" element={<Upgrade />} />
          </Route>

          {/* Full-screen Protected route (Reader View) */}
          <Route
            path="/read/:bookId"
            element={
              <ProtectedRoute>
                <Reader />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}
