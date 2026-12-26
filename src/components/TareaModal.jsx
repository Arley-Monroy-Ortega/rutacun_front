import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export default function TareaModal({
  abierto,
  tareaEditar,
  usuarios = [],
  guardando,
  onCerrar,
  onGuardar,
}) {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState('MEDIA');
  const [estado, setEstado] = useState('PENDIENTE');
  const [fechaEntrega, setFechaEntrega] = useState('');
  const [responsableId, setResponsableId] = useState('');
  const [errores, setErrores] = useState({});

  useEffect(() => {
    if (!abierto) return;
    if (tareaEditar) {
      setTitulo(tareaEditar.titulo || '');
      setDescripcion(tareaEditar.descripcion || '');
      setPrioridad(tareaEditar.prioridad || 'MEDIA');
      setEstado(tareaEditar.estado || 'PENDIENTE');
      // PostgreSQL a veces devuelve fecha ISO completa; nos quedamos solo con YYYY-MM-DD para el input date
      setFechaEntrega(
        tareaEditar.fecha_entrega ? String(tareaEditar.fecha_entrega).slice(0, 10) : ''
      );
      setResponsableId(
        tareaEditar.responsable_id ? String(tareaEditar.responsable_id) : ''
      );
    } else {
      setTitulo('');
      setDescripcion('');
      setPrioridad('MEDIA');
      setEstado('PENDIENTE');
      setFechaEntrega('');
      setResponsableId('');
    }
    setErrores({});
  }, [abierto, tareaEditar]);

  if (!abierto) return null;

  function validarFormulario() {
    const nuevosErrores = {};

    // Validamos mínimo 4 caracteres para mantener consistencia en toda la app
    if (!titulo.trim()) {
      nuevosErrores.titulo = 'El título de la tarea es obligatorio.';
    } else if (titulo.trim().length < 4) {
      nuevosErrores.titulo = 'El título debe tener al menos 4 caracteres.';
    }

    if (!['BAJA', 'MEDIA', 'ALTA'].includes(prioridad)) {
      nuevosErrores.prioridad = 'Selecciona una prioridad válida.';
    }

    if (!['PENDIENTE', 'EN_PROCESO', 'COMPLETADA'].includes(estado)) {
      nuevosErrores.estado = 'Selecciona un estado válido.';
    }

    if (fechaEntrega) {
      const fechaValida =
        /^\d{4}-\d{2}-\d{2}$/.test(fechaEntrega) && !Number.isNaN(Date.parse(fechaEntrega));
      if (!fechaValida) {
        nuevosErrores.fecha_entrega = 'Ingresa una fecha válida.';
      }
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }

  function manejarSubmit(e) {
    e.preventDefault();
    if (!validarFormulario()) return;

    onGuardar({
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      prioridad,
      estado,
      fecha_entrega: fechaEntrega || null,
      responsable_id: responsableId ? Number(responsableId) : null,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              {tareaEditar ? 'Editar tarea' : 'Nueva tarea'}
            </h2>
            <p className="text-xs text-[#475569]">
              Define qué hay pendiente, su prioridad y quién es responsable.
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-lg p-1.5 text-[#475569] hover:bg-slate-100"
            aria-label="Cerrar modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={manejarSubmit} className="space-y-4" noValidate>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
              Título de la tarea *
            </label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej: Conectar formulario de login con Express"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
                errores.titulo
                  ? 'border-[#EF4444] bg-red-50/40 focus:ring-2 focus:ring-red-200'
                  : 'border-[#E2E8F0] focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100'
              }`}
            />
            {errores.titulo && (
              <p className="mt-1 text-xs font-medium text-[#EF4444]">{errores.titulo}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
              Descripción
            </label>
            <textarea
              rows={2}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Detalles o notas rápidas para no olvidar..."
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
              Responsable / Estudiante asignado (opcional)
            </label>
            <select
              value={responsableId}
              onChange={(e) => setResponsableId(e.target.value)}
              className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#7C3AED] focus:ring-2 focus:ring-violet-100"
            >
              <option value="">Sin asignar (todo el grupo)</option>
              {usuarios.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nombre} ({u.rol})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                Prioridad
              </label>
              <select
                value={prioridad}
                onChange={(e) => setPrioridad(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#4F46E5]"
              >
                <option value="BAJA">Baja</option>
                <option value="MEDIA">Media</option>
                <option value="ALTA">Alta</option>
              </select>
              {errores.prioridad && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">{errores.prioridad}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                Estado
              </label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#4F46E5]"
              >
                <option value="PENDIENTE">Pendiente</option>
                <option value="EN_PROCESO">En proceso</option>
                <option value="COMPLETADA">Completada</option>
              </select>
              {errores.estado && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">{errores.estado}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                Fecha entrega
              </label>
              <input
                type="date"
                value={fechaEntrega}
                onChange={(e) => setFechaEntrega(e.target.value)}
                className={`w-full rounded-xl border px-3 py-2.5 text-sm outline-none transition ${
                  errores.fecha_entrega
                    ? 'border-[#EF4444] bg-red-50/40'
                    : 'border-[#E2E8F0] focus:border-[#4F46E5]'
                }`}
              />
              {errores.fecha_entrega && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">{errores.fecha_entrega}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onCerrar}
              disabled={guardando}
              className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-sm font-medium text-[#475569] transition hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:from-[#6D28D9] hover:to-[#5B21B6] disabled:opacity-60"
            >
              {guardando ? 'Guardando...' : tareaEditar ? 'Guardar cambios' : 'Crear tarea'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
