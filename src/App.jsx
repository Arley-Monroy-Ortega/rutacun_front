import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import CursoModal from './components/CursoModal';
import Toast from './components/Toast';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import CursosPage from './pages/CursosPage';
import CursoDetallePage from './pages/CursoDetallePage';
import { crearCurso } from './services/api';

function LayoutPrincipal({ onNotificar }) {
  const location = useLocation();
  const { isProfesor } = useAuth();
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [modalCursoGlobal, setModalCursoGlobal] = useState(false);
  const [guardandoCurso, setGuardandoCurso] = useState(false);
  const [recargaKey, setRecargaKey] = useState(0);

  async function manejarCrearCursoGlobal(datos) {
    setGuardandoCurso(true);
    try {
      await crearCurso(datos);
      onNotificar('Curso creado correctamente.', 'exito');
      setModalCursoGlobal(false);
      // Subimos este contador para que la vista activa vuelva a pedir los datos
      setRecargaKey((k) => k + 1);
    } catch (err) {
      onNotificar(err.message, 'error');
    } finally {
      setGuardandoCurso(false);
    }
  }

  let titulo = 'Dashboard';
  let subtitulo = 'Resumen de tus rutas de aprendizaje y entregas';
  if (location.pathname === '/cursos') {
    titulo = 'Mis Cursos';
    subtitulo = 'Administra tus materias, categorías y progreso';
  } else if (location.pathname.startsWith('/cursos/')) {
    titulo = 'Detalle del Curso';
    subtitulo = 'Gestiona tareas, prioridades y fechas de entrega';
  }

  return (
    <div className="flex min-h-screen bg-[#F6F8FC]">
      <Sidebar
        abiertoMovil={menuMovilAbierto}
        onCerrarMovil={() => setMenuMovilAbierto(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          titulo={titulo}
          subtitulo={subtitulo}
          onAbrirMenu={() => setMenuMovilAbierto(true)}
          onNuevoCurso={isProfesor ? () => setModalCursoGlobal(true) : null}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<DashboardPage recargaKey={recargaKey} />} />
            <Route
              path="/cursos"
              element={
                <CursosPage
                  recargaKey={recargaKey}
                  onNotificar={onNotificar}
                  onNuevoCursoNavbar={() => setModalCursoGlobal(true)}
                />
              }
            />
            <Route
              path="/cursos/:id"
              element={<CursoDetallePage onNotificar={onNotificar} />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {isProfesor && (
        <CursoModal
          abierto={modalCursoGlobal}
          cursoEditar={null}
          guardando={guardandoCurso}
          onCerrar={() => setModalCursoGlobal(false)}
          onGuardar={manejarCrearCursoGlobal}
        />
      )}
    </div>
  );
}

function RutasApp() {
  const [toast, setToast] = useState(null);

  // Muestra un aviso rápido abajo a la derecha y lo quita solo a los 3.5 segundos
  function notificar(mensaje, tipo = 'exito') {
    setToast({ mensaje, tipo });
    setTimeout(() => {
      setToast((actual) => (actual?.mensaje === mensaje ? null : actual));
    }, 3500);
  }

  return (
    <>
      <Routes>
        <Route path="/auth" element={<AuthPage onNotificar={notificar} />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <LayoutPrincipal onNotificar={notificar} />
            </ProtectedRoute>
          }
        />
      </Routes>

      <Toast toast={toast} onCerrar={() => setToast(null)} />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <RutasApp />
      </BrowserRouter>
    </AuthProvider>
  );
}
