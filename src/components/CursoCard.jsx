import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ListTodo,
  Pencil,
  Trash2,
  UserCheck,
} from 'lucide-react';
import ProgressBar from './ProgressBar';

export default function CursoCard({
  curso,
  puedeEditar = false,
  onEditar,
  onEliminar,
}) {
  const colorBorde = curso.color || '#4F46E5';
  const nombreDocente =
    curso.profesor_nombre ||
    (curso.profesor_id ? `Docente #${curso.profesor_id}` : 'Docente asignado');

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
      <div>
        {/* Cabecera con categoría y botones rápidos (solo visibles para profesor) */}
        <div className="mb-3 flex items-start justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: `${colorBorde}15`,
              color: colorBorde,
            }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: colorBorde }}
            />
            {curso.categoria || 'General'}
          </span>

          {/* Solo el profesor puede editar o borrar cursos, al estudiante le ocultamos esos botones */}
          {puedeEditar && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEditar(curso)}
                className="rounded-lg p-1.5 text-[#475569] transition hover:bg-violet-50 hover:text-[#6D28D9]"
                title="Editar curso"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onEliminar(curso)}
                className="rounded-lg p-1.5 text-[#475569] transition hover:bg-red-50 hover:text-[#EF4444]"
                title="Eliminar curso"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Título y descripción del curso */}
        <Link to={`/cursos/${curso.id}`} className="block">
          <h3 className="text-base font-bold text-[#0F172A] transition group-hover:text-[#6D28D9]">
            {curso.titulo}
          </h3>
          <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm text-[#475569]">
            {curso.descripcion || 'Sin descripción por ahora.'}
          </p>
        </Link>

        {/* Mostramos el docente asignado en la tarjeta para que se vea más real */}
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#475569]">
          <UserCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
          <span>Prof. {nombreDocente}</span>
        </p>
      </div>

      {/* Contadores de tareas y barra de avance */}
      <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between text-xs text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <ListTodo className="h-3.5 w-3.5 text-slate-400" />
            {curso.total_tareas ?? 0} tareas
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
            {curso.tareas_completadas ?? 0} completadas
          </span>
        </div>

        <ProgressBar porcentaje={curso.porcentaje_avance} />

        <Link
          to={`/cursos/${curso.id}`}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0F172A] transition hover:border-[#7C3AED] hover:bg-violet-50 hover:text-[#6D28D9]"
        >
          <span>Ver tareas del curso</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
