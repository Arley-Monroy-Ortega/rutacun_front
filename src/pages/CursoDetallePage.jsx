import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpDown,
  Calendar,
  ListTodo,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  actualizarTarea,
  cambiarEstadoTarea,
  crearTarea,
  eliminarTarea,
  obtenerCursoPorId,
  obtenerTareas,
  obtenerUsuarios,
} from '../services/api';
import ProgressBar from '../components/ProgressBar';
import EstadoBadge from '../components/EstadoBadge';
import PrioridadBadge from '../components/PrioridadBadge';
import TareaModal from '../components/TareaModal';
import ConfirmDialog from '../components/ConfirmDialog';

export default function CursoDetallePage({ onNotificar }) {
  const { id } = useParams();
  const { user, isProfesor } = useAuth();

  const [curso, setCurso] = useState(null);
  const [tareas, setTareas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroPrioridad, setFiltroPrioridad] = useState('');
  const [soloMisTareas, setSoloMisTareas] = useState(false);
  const [ordenFecha, setOrdenFecha] = useState('asc');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [tareaEditar, setTareaEditar] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const [tareaEliminar, setTareaEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  async function cargarDetalle() {
    setCargando(true);
    setErrorCarga('');
    try {
      const [infoCurso, listaTareas] = await Promise.all([
        obtenerCursoPorId(id),
        obtenerTareas({
          curso_id: id,
          responsable_id: soloMisTareas && user?.id ? user.id : undefined,
          estado: filtroEstado || undefined,
          prioridad: filtroPrioridad || undefined,
        }),
      ]);
      setCurso(infoCurso);
      setTareas(listaTareas);

      // Si es profesor, traemos la lista de usuarios reales para poder asignar tareas
      if (isProfesor) {
        const listaUsuarios = await obtenerUsuarios();
        setUsuarios(listaUsuarios);
      }
    } catch (err) {
      setErrorCarga(err.message);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarDetalle();
  }, [id, filtroEstado, filtroPrioridad, soloMisTareas]);

  // Cambiamos el estado de la tarea directo desde la tarjeta para no abrir otro modal
  async function manejarCambioEstadoRapido(tareaId, nuevoEstado) {
    try {
      await cambiarEstadoTarea(tareaId, nuevoEstado);
      onNotificar('Estado actualizado.', 'exito');
      await cargarDetalle();
    } catch (err) {
      onNotificar(err.message, 'error');
    }
  }

  async function manejarGuardarTarea(datos) {
    setGuardando(true);
    try {
      if (tareaEditar) {
        await actualizarTarea(tareaEditar.id, datos);
        onNotificar('Tarea actualizada correctamente.', 'exito');
      } else {
        await crearTarea(id, datos);
        onNotificar('Tarea creada correctamente.', 'exito');
      }
      setModalAbierto(false);
      await cargarDetalle();
    } catch (err) {
      onNotificar(err.message, 'error');
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarEliminacionTarea() {
    if (!tareaEliminar) return;
    setEliminando(true);
    try {
      await eliminarTarea(tareaEliminar.id);
      onNotificar('Tarea eliminada.', 'exito');
      setTareaEliminar(null);
      await cargarDetalle();
    } catch (err) {
      onNotificar(err.message, 'error');
    } finally {
      setEliminando(false);
    }
  }

  const tareasOrdenadas = [...tareas].sort((a, b) => {
    if (!a.fecha_entrega && !b.fecha_entrega) return 0;
    if (!a.fecha_entrega) return 1;
    if (!b.fecha_entrega) return -1;
    const comp = String(a.fecha_entrega).localeCompare(String(b.fecha_entrega));
    return ordenFecha === 'asc' ? comp : -comp;
  });

  if (cargando) {
    return (
      <div className="space-y-5">
        <div className="h-36 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
        <div className="h-64 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white" />
      </div>
    );
  }

  if (errorCarga || !curso) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-6 text-center shadow-xs">
        <AlertCircle className="mx-auto h-10 w-10 text-[#EF4444]" />
        <h2 className="mt-3 text-base font-bold text-[#0F172A]">
          No pudimos abrir este curso
        </h2>
        <p className="mt-1 text-sm text-[#475569]">
          {errorCarga || 'El curso solicitado no existe.'}
        </p>
        <div className="mt-4 flex justify-center gap-3">
          <Link
            to="/cursos"
            className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-slate-50"
          >
            Volver a cursos
          </Link>
          <button
            type="button"
            onClick={cargarDetalle}
            className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338CA]"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Reintentar</span>
          </button>
        </div>
      </div>
    );
  }

  const nombreDocente =
    curso.profesor_nombre ||
    (curso.profesor_id ? `Docente #${curso.profesor_id}` : 'Docente asignado');

  return (
    <div className="space-y-6">
      <Link
        to="/cursos"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] transition hover:text-[#4F46E5]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Volver a mis cursos</span>
      </Link>

      {/* Tarjeta resumen del curso */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                style={{
                  backgroundColor: `${curso.color || '#4F46E5'}15`,
                  color: curso.color || '#4F46E5',
                }}
              >
                {curso.categoria}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#475569]">
                <UserCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>Prof. {nombreDocente}</span>
              </span>
            </div>

            <h2 className="mt-2 text-xl font-bold text-[#0F172A] sm:text-2xl">
              {curso.titulo}
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              {curso.descripcion || 'Sin descripción registrada.'}
            </p>
          </div>

          {/* Solo el profesor puede crear nuevas tareas en el curso */}
          {isProfesor && (
            <button
              type="button"
              onClick={() => {
                setTareaEditar(null);
                setModalAbierto(true);
              }}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:from-[#6D28D9] hover:to-[#5B21B6]"
            >
              <Plus className="h-4 w-4" />
              <span>Nueva tarea</span>
            </button>
          )}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-2 flex items-center justify-between text-xs text-[#475569]">
            <span>
              {curso.tareas_completadas} de {curso.total_tareas} tareas completadas
            </span>
          </div>
          <ProgressBar porcentaje={curso.porcentaje_avance} />
        </div>
      </section>

      {/* Barra de filtros por estado, prioridad y orden */}
      <section className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] outline-none focus:border-[#4F46E5] sm:text-sm"
          >
            <option value="">Todos los estados</option>
            <option value="PENDIENTE">Pendiente</option>
            <option value="EN_PROCESO">En proceso</option>
            <option value="COMPLETADA">Completada</option>
          </select>

          <select
            value={filtroPrioridad}
            onChange={(e) => setFiltroPrioridad(e.target.value)}
            className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-medium text-[#0F172A] outline-none focus:border-[#4F46E5] sm:text-sm"
          >
            <option value="">Todas las prioridades</option>
            <option value="ALTA">Alta</option>
            <option value="MEDIA">Media</option>
            <option value="BAJA">Baja</option>
          </select>

          <button
            type="button"
            onClick={() => setSoloMisTareas((v) => !v)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition sm:text-sm ${
              soloMisTareas
                ? 'border-[#7C3AED] bg-violet-50 text-[#6D28D9]'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-50'
            }`}
          >
            Solo mis tareas
          </button>
        </div>

        <button
          type="button"
          onClick={() => setOrdenFecha((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#475569] transition hover:bg-slate-50 sm:text-sm"
        >
          <ArrowUpDown className="h-4 w-4" />
          <span>Fecha: {ordenFecha === 'asc' ? 'Más próximas' : 'Más lejanas'}</span>
        </button>
      </section>

      {/* Lista de tareas */}
      {tareasOrdenadas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-white p-10 text-center">
          <ListTodo className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-[#0F172A]">
            Aún no hay tareas aquí
          </h3>
          <p className="mt-1 text-sm text-[#475569]">
            {filtroEstado || filtroPrioridad
              ? 'No hay tareas que coincidan con los filtros seleccionados.'
              : isProfesor
              ? 'Agrega una tarea para empezar a medir el avance del curso.'
              : 'Cuando tu profesor agregue tareas aparecerán aquí.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tareasOrdenadas.map((tarea) => {
            const responsable =
              tarea.asignado_nombre ||
              tarea.responsable_nombre ||
              (tarea.asignado_a ? `Estudiante #${tarea.asignado_a}` : null);

            return (
              <article
                key={tarea.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs transition hover:border-slate-300 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`text-sm font-bold sm:text-base ${
                        tarea.estado === 'COMPLETADA'
                          ? 'text-slate-400 line-through'
                          : 'text-[#0F172A]'
                      }`}
                    >
                      {tarea.titulo}
                    </h3>
                    <PrioridadBadge prioridad={tarea.prioridad} />
                    <EstadoBadge estado={tarea.estado} />
                  </div>

                  {tarea.descripcion && (
                    <p className="text-sm text-[#475569]">{tarea.descripcion}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        {tarea.fecha_entrega
                          ? `Entrega: ${String(tarea.fecha_entrega).slice(0, 10)}`
                          : 'Sin fecha límite'}
                      </span>
                    </span>

                    {responsable && (
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        <span>Asignado a: {responsable}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Acciones rápidas: el estudiante puede cambiar estado, pero editar/borrar es solo para profesor */}
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <select
                    value={tarea.estado}
                    onChange={(e) => manejarCambioEstadoRapido(tarea.id, e.target.value)}
                    aria-label="Cambiar estado de tarea"
                    className="rounded-xl border border-[#E2E8F0] bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] outline-none focus:border-[#4F46E5]"
                  >
                    <option value="PENDIENTE">Pendiente</option>
                    <option value="EN_PROCESO">En proceso</option>
                    <option value="COMPLETADA">Completada</option>
                  </select>

                  {isProfesor && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setTareaEditar(tarea);
                          setModalAbierto(true);
                        }}
                        className="rounded-xl border border-[#E2E8F0] p-2 text-[#475569] transition hover:bg-slate-50 hover:text-[#4F46E5]"
                        title="Editar tarea"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setTareaEliminar(tarea)}
                        className="rounded-xl border border-[#E2E8F0] p-2 text-[#475569] transition hover:bg-red-50 hover:text-[#EF4444]"
                        title="Eliminar tarea"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <TareaModal
        abierto={modalAbierto}
        tareaEditar={tareaEditar}
        usuarios={usuarios}
        guardando={guardando}
        onCerrar={() => setModalAbierto(false)}
        onGuardar={manejarGuardarTarea}
      />

      <ConfirmDialog
        abierto={Boolean(tareaEliminar)}
        titulo="¿Eliminar esta tarea?"
        mensaje={`Vas a eliminar "${tareaEliminar?.titulo}". Esta acción no se puede deshacer.`}
        cargando={eliminando}
        onCancelar={() => setTareaEliminar(null)}
        onConfirmar={confirmarEliminacionTarea}
      />
    </div>
  );
}
