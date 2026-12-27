import { useEffect, useState } from 'react';
import { AlertCircle, BookOpen, Lock, Plus, RefreshCw, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  actualizarCurso,
  crearCurso,
  eliminarCurso,
  obtenerCursos,
} from '../services/api';
import CursoCard from '../components/CursoCard';
import CursoModal from '../components/CursoModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function CursosPage({ recargaKey, onNotificar, onNuevoCursoNavbar }) {
  const { isProfesor } = useAuth();
  const [cursos, setCursos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [cursoEditar, setCursoEditar] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const [cursoEliminar, setCursoEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  async function cargarCursos() {
    setCargando(true);
    setErrorCarga('');
    try {
      const lista = await obtenerCursos();
      setCursos(lista);
    } catch (err) {
      setErrorCarga(err.message);
    } finally {
      setCargando(false);
    }
  }

  // Aquí traemos los cursos desde el backend al cargar la pantalla
  useEffect(() => {
    cargarCursos();
  }, [recargaKey]);

  function abrirCrear() {
    if (!isProfesor) {
      onNotificar('Solo un usuario con rol PROFESOR puede crear cursos.', 'aviso');
      return;
    }
    if (onNuevoCursoNavbar) {
      onNuevoCursoNavbar();
      return;
    }
    setCursoEditar(null);
    setModalAbierto(true);
  }

  function abrirEditar(curso) {
    if (!isProfesor) {
      onNotificar('No tienes permisos para editar cursos.', 'aviso');
      return;
    }
    setCursoEditar(curso);
    setModalAbierto(true);
  }

  async function manejarGuardarCurso(datos) {
    setGuardando(true);
    try {
      if (cursoEditar) {
        await actualizarCurso(cursoEditar.id, datos);
        onNotificar('Curso actualizado correctamente.', 'exito');
      } else {
        await crearCurso(datos);
        onNotificar('Curso creado correctamente.', 'exito');
      }
      setModalAbierto(false);
      await cargarCursos();
    } catch (err) {
      onNotificar(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarEliminacion() {
    if (!cursoEliminar) return;
    setEliminando(true);
    try {
      await eliminarCurso(cursoEliminar.id);
      onNotificar('Curso eliminado junto con sus tareas.', 'exito');
      setCursoEliminar(null);
      await cargarCursos();
    } catch (err) {
      onNotificar(err.message, 'error');
    } finally {
      setEliminando(false);
    }
  }

  // Filtrado rápido en el navegador por título, categoría o docente
  const cursosFiltrados = cursos.filter((c) => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return true;
    return (
      c.titulo.toLowerCase().includes(q) ||
      (c.categoria || '').toLowerCase().includes(q) ||
      (c.profesor_nombre || '').toLowerCase().includes(q) ||
      (c.descripcion || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Aviso claro de permisos cuando entra un estudiante */}
      {!isProfesor && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs font-medium text-sky-900">
          <Lock className="h-4 w-4 shrink-0 text-[#0EA5E9]" />
          <span>
            Estás en modo <strong>ESTUDIANTE</strong>: puedes consultar los cursos y actualizar el estado de tus tareas. Solo el profesor puede crear, editar o borrar cursos.
          </span>
        </div>
      )}

      {/* Barra superior con buscador y botón de nuevo curso (solo para profesor) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar curso, categoría o docente..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-white py-2.5 pr-4 pl-10 text-sm outline-none transition focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {isProfesor && (
          <button
            type="button"
            onClick={abrirCrear}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:from-[#6D28D9] hover:to-[#5B21B6]"
          >
            <Plus className="h-4 w-4" />
            <span>Crear curso</span>
          </button>
        )}
      </div>

      {/* Estado de carga */}
      {cargando && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-60 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
          ))}
        </div>
      )}

      {/* Error si el backend está caído */}
      {!cargando && errorCarga && (
        <div className="rounded-2xl border border-red-200 bg-white p-6 text-center shadow-xs">
          <AlertCircle className="mx-auto h-10 w-10 text-[#EF4444]" />
          <h2 className="mt-3 text-base font-bold text-[#0F172A]">
            Error al cargar los cursos
          </h2>
          <p className="mt-1 text-sm text-[#475569]">{errorCarga}</p>
          <button
            type="button"
            onClick={cargarCursos}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338CA]"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Reintentar</span>
          </button>
        </div>
      )}

      {/* Estado vacío cuando no hay cursos o el buscador no encuentra nada */}
      {!cargando && !errorCarga && cursosFiltrados.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-white p-10 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-[#0F172A]">
            {busqueda ? 'No encontramos cursos con ese filtro' : 'Aún no hay cursos disponibles'}
          </h3>
          <p className="mt-1 text-sm text-[#475569]">
            {busqueda
              ? 'Prueba escribiendo otro nombre o limpia el buscador.'
              : isProfesor
              ? 'Crea tu primer curso para empezar a organizar tus tareas.'
              : 'Cuando tu profesor publique un curso aparecerá aquí.'}
          </p>
        </div>
      )}

      {/* Grilla de tarjetas */}
      {!cargando && !errorCarga && cursosFiltrados.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {cursosFiltrados.map((curso) => (
            <CursoCard
              key={curso.id}
              curso={curso}
              puedeEditar={isProfesor}
              onEditar={abrirEditar}
              onEliminar={(c) => {
                if (!isProfesor) {
                  onNotificar('No tienes permisos para eliminar cursos.', 'aviso');
                  return;
                }
                setCursoEliminar(c);
              }}
            />
          ))}
        </div>
      )}

      <CursoModal
        abierto={modalAbierto}
        cursoEditar={cursoEditar}
        guardando={guardando}
        onCerrar={() => setModalAbierto(false)}
        onGuardar={manejarGuardarCurso}
      />

      {/* Ojo: si borras un curso se van también sus tareas por el ON DELETE CASCADE */}
      <ConfirmDialog
        abierto={Boolean(cursoEliminar)}
        titulo="¿Eliminar este curso?"
        mensaje={`Si eliminas "${cursoEliminar?.titulo}", también se borrarán todas sus tareas asociadas de forma permanente.`}
        cargando={eliminando}
        onCancelar={() => setCursoEliminar(null)}
        onConfirmar={confirmarEliminacion}
      />
    </div>
  );
}
