import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TareasPage from './pages/TareasPage';
import TareaDetallePage from './pages/TareaDetallePage';
import TareaFormPage from './pages/TareaFormPage';
import ResumenPage from './pages/ResumenPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Navbar />
                <Navigate to="/tareas" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tareas"
            element={
              <ProtectedRoute>
                <Navbar />
                <TareasPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tareas/nueva"
            element={
              <ProtectedRoute roles={['admin', 'lider']}>
                <Navbar />
                <TareaFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tareas/:id"
            element={
              <ProtectedRoute>
                <Navbar />
                <TareaDetallePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tareas/:id/editar"
            element={
              <ProtectedRoute roles={['admin', 'lider']}>
                <Navbar />
                <TareaFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resumen"
            element={
              <ProtectedRoute roles={['admin', 'lider']}>
                <Navbar />
                <ResumenPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
