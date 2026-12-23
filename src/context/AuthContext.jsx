import { createContext, useContext, useEffect, useState } from 'react';
import {
  guardarSesionLocal,
  limpiarSesionLocal,
  loginUsuario,
  obtenerTokenGuardado,
  obtenerUsuarioGuardado,
  registrarUsuario,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Guardamos el token y los datos del usuario para no pedir login en cada recarga
  const [token, setToken] = useState(() => obtenerTokenGuardado());
  const [user, setUser] = useState(() => obtenerUsuarioGuardado());

  function cerrarSesion() {
    limpiarSesionLocal();
    setToken(null);
    setUser(null);
  }

  // Si el backend responde 401 en cualquier petición, limpiamos sesión sin romper la app
  useEffect(() => {
    function manejarNoAutorizado() {
      cerrarSesion();
    }

    window.addEventListener('rutacun:unauthorized', manejarNoAutorizado);
    return () => window.removeEventListener('rutacun:unauthorized', manejarNoAutorizado);
  }, []);

  async function login(credenciales) {
    const data = await loginUsuario(credenciales);
    const nuevoToken = data.token;
    const usuario = data.usuario || data.user;

    guardarSesionLocal(nuevoToken, usuario);
    setToken(nuevoToken);
    setUser(usuario);
    return usuario;
  }

  async function register(datos) {
    const data = await registrarUsuario(datos);
    const nuevoToken = data.token;
    const usuario = data.usuario || data.user;

    // Si el backend devuelve token de una vez al registrar, dejamos la sesión iniciada
    if (nuevoToken && usuario) {
      guardarSesionLocal(nuevoToken, usuario);
      setToken(nuevoToken);
      setUser(usuario);
    }
    return data;
  }

  const isProfesor = user?.rol === 'PROFESOR';
  const isEstudiante = user?.rol === 'ESTUDIANTE';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isProfesor,
        isEstudiante,
        login,
        register,
        logout: cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider.');
  }
  return ctx;
}
