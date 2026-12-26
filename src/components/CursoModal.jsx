import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const COLORES_SUGERIDOS = [
  '#7C3AED', // Violeta eléctrico
  '#06B6D4', // Cian moderno
  '#10B981', // Esmeralda
  '#F59E0B', // Ámbar
  '#E11D48', // Rosa coral
  '#3B82F6', // Azul vivo
];

export default function CursoModal({ abierto, cursoEditar, guardando, onCerrar, onGuardar }) {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState('General');
  const [color, setColor] = useState('#4F46E5');
  const [errores, setErrores] = useState({});

  // Cada vez que se abre el modal cargamos los datos si es edición, o limpiamos si es nuevo
  useEffect(() => {
    if (!abierto) return;
    if (cursoEditar) {
      setTitulo(cursoEditar.titulo || '');
      setDescripcion(cursoEditar.descripcion || '');
      setCategoria(cursoEditar.categoria || 'General');
      setColor(cursoEditar.color || '#7C3AED');
    } else {
      setTitulo('');
      setDescripcion('');
      setCategoria('General');
      setColor('#7C3AED');
    }
    setErrores({});
  }, [abierto, cursoEditar]);

  if (!abierto) return null;

  function validarFormulario() {
    const nuevosErrores = {};

    // Si el usuario deja el título muy corto no dejamos guardar
    if (!titulo.trim()) {
      nuevosErrores.titulo = 'El título del curso es obligatorio.';
    } else if (titulo.trim().length < 4) {
      nuevosErrores.titulo = 'El título debe tener al menos 4 caracteres.';
    }

    if (!categoria.trim()) {
      nuevosErrores.categoria = 'Ponle una categoría para organizarlo mejor.';
    } else if (categoria.trim().length < 2) {
      nuevosErrores.categoria = 'La categoría debe tener al menos 2 caracteres.';
    }

    if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color.trim())) {
      nuevosErrores.color = 'Escoge un color hexadecimal válido.';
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
      categoria: categoria.trim(),
      color: color.trim(),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              {cursoEditar ? 'Editar curso' : 'Crear nuevo curso'}
            </h2>
            <p className="text-xs text-[#475569]">
              Organiza una materia o ruta de aprendizaje con sus tareas.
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
          {/* Campo título */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
              Título del curso *
            </label>
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej: Ingeniería Web con Node.js"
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

          {/* Campo descripción */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
              Descripción
            </label>
            <textarea
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="¿Qué temas o metas vas a cubrir en este curso?"
              className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          {/* Categoría y color */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                Categoría *
              </label>
              <input
                type="text"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                placeholder="Backend, Datos, Cloud..."
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
                  errores.categoria
                    ? 'border-[#EF4444] bg-red-50/40 focus:ring-2 focus:ring-red-200'
                    : 'border-[#E2E8F0] focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100'
                }`}
              />
              {errores.categoria && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">{errores.categoria}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                Color identificador
              </label>
              <div className="flex items-center gap-2 pt-1.5">
                {COLORES_SUGERIDOS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`h-7 w-7 rounded-full transition ${
                      color.toLowerCase() === c.toLowerCase()
                        ? 'scale-110 ring-2 ring-[#0F172A] ring-offset-2'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
              {errores.color && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">{errores.color}</p>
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
              {guardando ? 'Guardando...' : cursoEditar ? 'Guardar cambios' : 'Crear curso'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
