// URL base de nuestra API; si el usuario olvidó poner "/api" al final, se lo agregamos
const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
const API_URL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

const STORAGE_TOKEN_KEY = 'rutacun_token';
const STORAGE_USER_KEY = 'rutacun_usuario';

/**
 * Error personalizado para guardar el código HTTP y los errores por campo
 * que nos manda el backend (sobre todo en 400, 401, 403 y 422).
 */
export class ApiError extends Error {
  constructor(mensaje, status, errores = []) {
    super(mensaje);
    this.name = 'ApiError';
    this.status = status;
    this.errores = errores;
  }
}

// Helpers sencillos para leer/guardar la sesión en localStorage
export function obtenerTokenGuardado() {
  return localStorage.getItem(STORAGE_TOKEN_KEY);
}

export function guardarSesionLocal(token, usuario) {
  localStorage.setItem(STORAGE_TOKEN_KEY, token);
  localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(usuario));
}

export function obtenerUsuarioGuardado() {
  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function limpiarSesionLocal() {
  localStorage.removeItem(STORAGE_TOKEN_KEY);
  localStorage.removeItem(STORAGE_USER_KEY);
}

// Función central para hacer peticiones con fetch, adjuntar el JWT y manejar errores HTTP
async function request(ruta, opciones = {}) {
  const token = obtenerTokenGuardado();
  const headers = {
    'Content-Type': 'application/json',
    ...opciones.headers,
  };

  // Si tenemos token guardado lo mandamos en el header Authorization
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers,
    });
  } catch {
    // Si fetch lanza excepción es porque el servidor está apagado o no hay red
    throw new ApiError(
      'No pudimos conectarnos con el servidor. Revisa que el backend esté corriendo.',
      0
    );
  }

  let data = null;
  try {
    data = await respuesta.json();
  } catch {
    data = null;
  }

  if (!respuesta.ok) {
    // Si el backend responde 401 en rutas protegidas, avisamos al contexto para cerrar sesión
    if (respuesta.status === 401 && !ruta.startsWith('/auth/')) {
      window.dispatchEvent(new CustomEvent('rutacun:unauthorized'));
    }

    let mensajePorDefecto = 'Ocurrió un error inesperado en el servidor.';
    if (respuesta.status === 400) mensajePorDefecto = 'Los datos o el parámetro enviado no son válidos.';
    if (respuesta.status === 401) mensajePorDefecto = 'Tu sesión venció o las credenciales no son correctas.';
    if (respuesta.status === 403) mensajePorDefecto = 'No tienes permisos para realizar esta acción.';
    if (respuesta.status === 404) mensajePorDefecto = 'No encontramos el recurso que estás buscando.';
    if (respuesta.status === 422) mensajePorDefecto = 'Revisa los campos del formulario, hay datos inválidos.';
    if (respuesta.status >= 500) mensajePorDefecto = 'El servidor tuvo un fallo interno (500). Intenta más tarde.';

    throw new ApiError(
      data?.mensaje || data?.message || mensajePorDefecto,
      respuesta.status,
      data?.errores || []
    );
  }

  return data;
}

// --- Endpoints de Autenticación ---
export async function loginUsuario(credenciales) {
  const res = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credenciales),
  });
  return res.datos || res;
}

export async function registrarUsuario(datos) {
  const res = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(datos),
  });
  return res.datos || res;
}

// --- Endpoints de Usuarios ---
export async function obtenerUsuarios() {
  const res = await request('/usuarios');
  return res.datos;
}

// --- Endpoints de salud ---
export function verificarSalud() {
  return request('/health');
}

// --- Endpoints de Cursos ---
export async function obtenerCursos() {
  const res = await request('/cursos');
  return res.datos;
}

export async function obtenerCursoPorId(id) {
  const res = await request(`/cursos/${id}`);
  return res.datos;
}

export async function crearCurso(payload) {
  const res = await request('/cursos', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.datos;
}

export async function actualizarCurso(id, payload) {
  const res = await request(`/cursos/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res.datos;
}

export async function eliminarCurso(id) {
  const res = await request(`/cursos/${id}`, {
    method: 'DELETE',
  });
  return res.datos;
}

// --- Endpoints de Tareas ---
export async function obtenerTareas(filtros = {}) {
  const params = new URLSearchParams();
  if (filtros.curso_id) params.set('curso_id', filtros.curso_id);
  if (filtros.responsable_id) params.set('responsable_id', filtros.responsable_id);
  if (filtros.estado) params.set('estado', filtros.estado);
  if (filtros.prioridad) params.set('prioridad', filtros.prioridad);

  const query = params.toString();
  const res = await request(`/tareas${query ? `?${query}` : ''}`);
  return res.datos;
}

export async function crearTarea(cursoId, payload) {
  const res = await request(`/cursos/${cursoId}/tareas`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.datos;
}

export async function actualizarTarea(id, payload) {
  const res = await request(`/tareas/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res.datos;
}

export async function cambiarEstadoTarea(id, estado) {
  const res = await request(`/tareas/${id}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ estado }),
  });
  return res.datos;
}

export async function eliminarTarea(id) {
  const res = await request(`/tareas/${id}`, {
    method: 'DELETE',
  });
  return res.datos;
}
