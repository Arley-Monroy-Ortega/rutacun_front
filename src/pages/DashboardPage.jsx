import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  Clock,
  RefreshCw,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { obtenerCursos, obtenerTareas } from '../services/api';
import ProgressBar from '../components/ProgressBar';
import EstadoBadge from '../components/EstadoBadge';
import PrioridadBadge from '../components/PrioridadBadge';

export default function DashboardPage({ recargaKey }) {
  const { user, isProfesor } = useAuth();
  const [cursos, setCursos] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  async function cargarResumen() {
    setCargando(true);
    setErrorCarga('');
    try {
      // Pedimos cursos y tareas al mismo tiempo para armar el resumen más rápido
      const [listaCursos, listaTareas] = await Promise.all([
        obtenerCursos(),
        obtenerTareas(),
      ]);
      setCursos(listaCursos);
      setTareas(listaTareas);
    } catch (err) {
      setErrorCarga(err.message);
    } finally {
      setCargando(false);
    }
  }

  // Aquí traemos los datos desde el backend al cargar la pantalla (o si se crea un curso nuevo)
  useEffect(() => {
    cargarResumen();
  }, [recargaKey]);

  const totalCursos = cursos.length;
  const tareasPendientes = tareas.filter((t) => t.estado === 'PENDIENTE').length;
  const tareasEnProceso = tareas.filter((t) => t.estado === 'EN_PROCESO').length;
  const tareasCompletadas = tareas.filter((t) => t.estado === 'COMPLETADA').length;
  const avanceGlobal =
    tareas.length > 0 ? Math.round((tareasCompletadas / tareas.length) * 100) : 0;

  const proximasEntregas = tareas
    .filter((t) => t.estado !== 'COMPLETADA' && t.fecha_entrega)
    .slice(0, 5);

  if (cargando) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
          <div className="h-72 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        </div>
      </div>
    );
  }

  if (errorCarga) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-6 text-center shadow-xs">
        <AlertCircle className="mx-auto h-10 w-10 text-[#EF4444]" />
        <h2 className="mt-3 text-base font-bold text-[#0F172A]">
          No pudimos cargar tu resumen
        </h2>
        <p className="mt-1 text-sm text-[#475569]">{errorCarga}</p>
        <button
          type="button"
          onClick={cargarResumen}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338CA]"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Reintentar</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Saludo personalizado con el rol actual */}
      <section className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-bold text-[#0F172A] sm:text-xl">
              ¡Hola, {user?.nombre || 'Estudiante'}!
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                isProfesor
                  ? 'bg-violet-100 text-[#6D28D9]'
                  : 'bg-cyan-100 text-[#0891B2]'
              }`}
            >
              {user?.rol || 'ESTUDIANTE'}
            </span>
          </div>
          <p className="mt-1 text-sm text-[#475569]">
            {isProfesor
              ? 'Puedes crear cursos, asignar tareas y revisar el avance del grupo.'
              : 'Revisa tus cursos asignados y actualiza el estado de tus tareas.'}
          </p>
        </div>

        <Link
          to="/cursos"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-slate-50 px-4 py-2 text-xs font-semibold text-[#0F172A] transition hover:border-[#4F46E5] hover:bg-indigo-50 hover:text-[#4F46E5] sm:text-sm"
        >
          <span>Ir a mis cursos</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* Tarjetas de métricas generales */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
              Total cursos
            </span>
            <div className="rounded-xl bg-violet-50 p-2 text-[#7C3AED]">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#0F172A]">{totalCursos}</p>
          <p className="mt-1 text-xs text-[#475569]">Rutas activas registradas</p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
              Pendientes
            </span>
            <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#0F172A]">{tareasPendientes}</p>
          <p className="mt-1 text-xs text-[#475569]">Tareas por arrancar</p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
              En progreso
            </span>
            <div className="rounded-xl bg-amber-50 p-2 text-[#F59E0B]">
              <CalendarClock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#0F172A]">{tareasEnProceso}</p>
          <p className="mt-1 text-xs text-[#475569]">Trabajando actualmente</p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#475569]">
              Avance global
            </span>
            <div className="rounded-xl bg-emerald-50 p-2 text-[#10B981]">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-bold text-[#0F172A]">{avanceGlobal}%</p>
          <div className="mt-2">
            <ProgressBar porcentaje={avanceGlobal} mostrarTexto={false} altura="h-2" />
          </div>
        </div>
      </section>

      {/* Bloque inferior: avance por curso con su docente y próximas entregas */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Progreso por curso</h2>
              <p className="text-xs text-[#475569]">Avance según tus tareas completadas</p>
            </div>
            <Link
              to="/cursos"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D28D9] hover:underline"
            >
              <span>Ver todos</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {cursos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-slate-50 p-6 text-center">
              <p className="text-sm font-medium text-[#475569]">
                Todavía no hay cursos creados.
              </p>
              {isProfesor && (
                <Link
                  to="/cursos"
                  className="mt-2 inline-block text-xs font-semibold text-[#4F46E5] hover:underline"
                >
                  Ir a crear el primero
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {cursos.map((curso) => (
                <Link
                  key={curso.id}
                  to={`/cursos/${curso.id}`}
                  className="block rounded-xl border border-slate-100 p-3.5 transition hover:border-[#E2E8F0] hover:bg-slate-50/70"
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-[#0F172A]">
                      {curso.titulo}
                    </span>
                    <span className="shrink-0 text-xs text-[#475569]">
                      {curso.tareas_completadas}/{curso.total_tareas} tareas
                    </span>
                  </div>
                  <p className="mb-2 inline-flex items-center gap-1 text-[11px] text-[#475569]">
                    <UserCheck className="h-3 w-3 text-[#7C3AED]" />
                    <span>
                      Prof.{' '}
                      {curso.profesor_nombre ||
                        (curso.profesor_id ? `Docente #${curso.profesor_id}` : 'Docente asignado')}
                    </span>
                  </p>
                  <ProgressBar porcentaje={curso.porcentaje_avance} altura="h-2" />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold text-[#0F172A]">Próximas entregas</h2>
            <p className="text-xs text-[#475569]">
              Tareas pendientes o en proceso ordenadas por fecha límite
            </p>
          </div>

          {proximasEntregas.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E2E8F0] bg-slate-50 p-6 text-center">
              <p className="text-sm font-medium text-[#475569]">
                No tienes entregas pendientes con fecha asignada.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {proximasEntregas.map((tarea) => (
                <Link
                  key={tarea.id}
                  to={`/cursos/${tarea.curso_id}`}
                  className="flex flex-col gap-2 rounded-xl border border-slate-100 p-3.5 transition hover:border-[#E2E8F0] hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0F172A]">
                      {tarea.titulo}
                    </p>
                    <p className="mt-0.5 text-xs text-[#475569]">
                      {tarea.curso_titulo} · Entrega:{' '}
                      <span className="font-medium text-[#0F172A]">
                        {String(tarea.fecha_entrega).slice(0, 10)}
                      </span>
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <PrioridadBadge prioridad={tarea.prioridad} />
                    <EstadoBadge estado={tarea.estado} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
