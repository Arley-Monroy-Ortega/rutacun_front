import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, GraduationCap, Lock, Mail, User, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ onNotificar }) {
  const { isAuthenticated, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.from?.pathname || '/';

  const [modo, setModo] = useState('login'); // 'login' | 'register'
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('ESTUDIANTE');

  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [cargando, setCargando] = useState(false);

  // Si ya inició sesión antes, lo mandamos directo al dashboard
  if (isAuthenticated) {
    return <Navigate to={destino} replace />;
  }

  function cambiarModo(nuevoModo) {
    setModo(nuevoModo);
    setErrores({});
    setErrorServidor('');
  }

  function validarCampos() {
    const nuevosErrores = {};
    const correoLimpio = email.trim();

    if (modo === 'register') {
      if (!nombre.trim()) {
        nuevosErrores.nombre = 'Escribe tu nombre completo.';
      } else if (nombre.trim().length < 3) {
        nuevosErrores.nombre = 'El nombre debe tener al menos 3 caracteres.';
      }
    }

    if (!correoLimpio) {
      nuevosErrores.email = 'El correo es obligatorio.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      nuevosErrores.email = 'Ingresa un correo electrónico válido.';
    }

    if (!password) {
      nuevosErrores.password = 'Ingresa tu contraseña.';
    } else if (password.length < 6) {
      nuevosErrores.password = 'La contraseña debe tener mínimo 6 caracteres.';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  }

  async function manejarSubmit(e) {
    e.preventDefault();
    setErrorServidor('');

    if (!validarCampos()) return;

    setCargando(true);
    try {
      if (modo === 'login') {
        const usuario = await login({
          email: email.trim(),
          password,
        });
        onNotificar?.(`¡Hola de nuevo, ${usuario?.nombre || 'bienvenido'}!`, 'exito');
        navigate(destino, { replace: true });
      } else {
        const res = await register({
          nombre: nombre.trim(),
          email: email.trim(),
          password,
          rol,
        });

        // Si el backend devuelve token al registrar ya quedamos logueados; si no, pasamos a login
        if (res?.token) {
          onNotificar?.('Cuenta creada correctamente. ¡Bienvenido!', 'exito');
          navigate(destino, { replace: true });
        } else {
          onNotificar?.('Cuenta creada. Ahora inicia sesión con tus datos.', 'exito');
          cambiarModo('login');
        }
      }
    } catch (err) {
      setErrorServidor(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F8FC] bg-[radial-gradient(ellipse_at_top,_rgba(124,58,237,0.08),_transparent_55%)] p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Encabezado con marca del proyecto */}
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] text-white shadow-md shadow-violet-200">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#0F172A]">
            RutaCUN
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Sistema de Gestión de Tareas y Rutas de Aprendizaje
          </p>
        </div>

        {/* Tarjeta principal de login / registro */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-7">
          {/* Pestañas Login / Registro */}
          <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => cambiarModo('login')}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                modo === 'login'
                  ? 'bg-white text-[#6D28D9] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => cambiarModo('register')}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                modo === 'register'
                  ? 'bg-white text-[#6D28D9] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Crear cuenta
            </button>
          </div>

          {/* Alerta de error del servidor (400 / 401 / etc.) */}
          {errorServidor && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-medium text-[#EF4444]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorServidor}</span>
            </div>
          )}

          <form onSubmit={manejarSubmit} className="space-y-4" noValidate>
            {modo === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                  Nombre completo *
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej: Laura Martínez"
                    className={`w-full rounded-xl border py-2.5 pr-3.5 pl-10 text-sm outline-none transition ${
                      errores.nombre
                        ? 'border-[#EF4444] bg-red-50/40 focus:ring-2 focus:ring-red-200'
                        : 'border-[#E2E8F0] focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100'
                    }`}
                  />
                </div>
                {errores.nombre && (
                  <p className="mt-1 text-xs font-medium text-[#EF4444]">{errores.nombre}</p>
                )}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                Correo electrónico *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tucorreo@cun.edu.co"
                  className={`w-full rounded-xl border py-2.5 pr-3.5 pl-10 text-sm outline-none transition ${
                    errores.email
                      ? 'border-[#EF4444] bg-red-50/40 focus:ring-2 focus:ring-red-200'
                      : 'border-[#E2E8F0] focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100'
                  }`}
                />
              </div>
              {errores.email && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">{errores.email}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                Contraseña *
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className={`w-full rounded-xl border py-2.5 pr-3.5 pl-10 text-sm outline-none transition ${
                    errores.password
                      ? 'border-[#EF4444] bg-red-50/40 focus:ring-2 focus:ring-red-200'
                      : 'border-[#E2E8F0] focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100'
                  }`}
                />
              </div>
              {errores.password && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">{errores.password}</p>
              )}
            </div>

            {modo === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#0F172A]">
                  Tipo de usuario (Rol)
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRol('ESTUDIANTE')}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                      rol === 'ESTUDIANTE'
                        ? 'border-[#06B6D4] bg-cyan-50 text-[#0891B2]'
                        : 'border-[#E2E8F0] text-[#475569] hover:bg-slate-50'
                    }`}
                  >
                    <UserCheck className="h-4 w-4" />
                    <span>ESTUDIANTE</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRol('PROFESOR')}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                      rol === 'PROFESOR'
                        ? 'border-[#7C3AED] bg-violet-50 text-[#6D28D9]'
                        : 'border-[#E2E8F0] text-[#475569] hover:bg-slate-50'
                    }`}
                  >
                    <GraduationCap className="h-4 w-4" />
                    <span>PROFESOR</span>
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="w-full rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:from-[#6D28D9] hover:to-[#5B21B6] disabled:opacity-60"
            >
              {cargando
                ? 'Procesando...'
                : modo === 'login'
                ? 'Entrar al sistema'
                : 'Registrarme'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
