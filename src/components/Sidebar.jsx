import { NavLink } from 'react-router-dom';
import { BookOpen, GraduationCap, LayoutDashboard, LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Opciones del menú principal para no repetirlas entre escritorio y móvil
const enlaces = [
  { to: '/', label: 'Dashboard', icono: LayoutDashboard, exact: true },
  { to: '/cursos', label: 'Mis Cursos', icono: BookOpen, exact: false },
];

export default function Sidebar({ abiertoMovil, onCerrarMovil }) {
  const { user, isProfesor, logout } = useAuth();

  return (
    <>
      {/* Fondo oscuro semitransparente cuando el menú se abre en celular */}
      {abiertoMovil && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={onCerrarMovil}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col border-r border-[#E2E8F0] bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
          abiertoMovil ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo y nombre del proyecto */}
        <div className="flex h-16 items-center justify-between border-b border-[#E2E8F0] px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] text-white shadow-sm shadow-violet-200">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-[#0F172A]">RutaCUN</p>
              <p className="text-[11px] font-medium text-[#475569]">Ingeniería Web</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCerrarMovil}
            className="rounded-lg p-1.5 text-[#475569] hover:bg-slate-100 lg:hidden"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Enlaces de navegación */}
        <nav className="flex-1 space-y-1.5 p-4">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Navegación
          </p>

          {enlaces.map((item) => {
            const Icono = item.icono;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                onClick={onCerrarMovil}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] text-white shadow-sm shadow-violet-200'
                      : 'text-[#475569] hover:bg-violet-50/70 hover:text-[#5B21B6]'
                  }`
                }
              >
                <Icono className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Tarjeta del usuario actual y botón para cerrar sesión */}
        <div className="space-y-3 border-t border-[#E2E8F0] p-4">
          {user && (
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-xs font-bold text-[#0F172A]">
                  {user.nombre}
                </p>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    isProfesor
                      ? 'bg-violet-100 text-[#6D28D9]'
                      : 'bg-cyan-100 text-[#0891B2]'
                  }`}
                >
                  {user.rol}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-[#475569]">
                {user.correo || user.email}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              onCerrarMovil();
              logout();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs font-semibold text-[#475569] transition hover:border-red-200 hover:bg-red-50 hover:text-[#EF4444]"
          >
            <LogOut className="h-4 w-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>
    </>
  );
}
