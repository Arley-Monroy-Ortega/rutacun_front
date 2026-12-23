import { LogOut, Menu, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ titulo, subtitulo, onAbrirMenu, onNuevoCurso }) {
  const { user, isProfesor, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {/* Botón hamburguesa solo visible en móvil y tablet */}
        <button
          type="button"
          onClick={onAbrirMenu}
          className="rounded-xl border border-[#E2E8F0] p-2 text-[#475569] hover:bg-slate-50 lg:hidden"
          aria-label="Abrir menú"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-bold text-[#0F172A] sm:text-lg">
            {titulo}
          </h1>
          {subtitulo && (
            <p className="hidden truncate text-xs text-[#475569] sm:block">{subtitulo}</p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Solo el profesor puede crear o borrar cursos, al estudiante le ocultamos ese botón */}
        {isProfesor && onNuevoCurso && (
          <button
            type="button"
            onClick={onNuevoCurso}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-violet-200 transition hover:from-[#6D28D9] hover:to-[#5B21B6] sm:px-4 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nuevo curso</span>
            <span className="sm:hidden">Crear</span>
          </button>
        )}

        {/* Perfil rápido visible en pantallas medianas y grandes */}
        {user && (
          <div className="hidden items-center gap-2 rounded-xl border border-[#E2E8F0] bg-slate-50 px-3 py-1.5 md:flex">
            <span className="max-w-[120px] truncate text-xs font-semibold text-[#0F172A]">
              {user.nombre}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                isProfesor
                  ? 'bg-violet-100 text-[#6D28D9]'
                  : 'bg-cyan-100 text-[#0891B2]'
              }`}
            >
              {user.rol}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] p-2 text-xs font-medium text-[#475569] transition hover:border-red-200 hover:bg-red-50 hover:text-[#EF4444] sm:px-3"
          title="Cerrar sesión"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Salir</span>
        </button>
      </div>
    </header>
  );
}
