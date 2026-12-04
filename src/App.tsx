import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Maquinas } from './pages/Maquinas';
import { Rentas } from './pages/Rentas';
import { Taller } from './pages/Taller';
import { Baterias } from './pages/Baterias'; // <--- AGREGAR

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/maquinas" element={<ProtectedRoute><Maquinas /></ProtectedRoute>} />
          <Route path="/rentas" element={<ProtectedRoute><Rentas /></ProtectedRoute>} />
          <Route path="/taller" element={<ProtectedRoute><Taller /></ProtectedRoute>} />
          <Route path="/baterias" element={<ProtectedRoute><Baterias /></ProtectedRoute>} /> {/* <--- AGREGAR */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;