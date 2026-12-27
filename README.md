# Frontend - RutaCUN (Tareas y Rutas de Aprendizaje)

Interfaz web hecha con **React + Vite** y **Tailwind CSS**, conectada a nuestra API REST en Node.js/Express + PostgreSQL con autenticación **JWT** y control de permisos por rol (`PROFESOR` y `ESTUDIANTE`).

## Cómo levantarlo en local

1. Instalar las dependencias:
   ```bash
   npm install
   ```

2. Configurar la variable de entorno copiando `.env.example` a `.env`:
   ```bash
   cp .env.example .env
   ```
   Revisa que `.env` apunte al backend:
   ```env
   VITE_API_URL=http://localhost:3000/api
   ```

3. Arrancar el servidor de desarrollo (con el backend encendido):
   ```bash
   npm run dev
   ```

4. Generar compilación para producción:
   ```bash
   npm run build
   ```

## Roles y usuarios de prueba

Desde la pantalla `/auth` puedes registrarte o iniciar sesión eligiendo el rol:
- **PROFESOR** (ej. `profe@cun.edu.co` / `123456`): puede crear, editar y eliminar cursos y tareas, además de cambiar estados.
- **ESTUDIANTE** (ej. `estudiante@cun.edu.co` / `123456`): puede consultar los cursos y sus docentes, filtrar tareas y actualizar el estado (`PENDIENTE`, `EN_PROCESO`, `COMPLETADA`) sin botones destructivos.

## Nota para las capturas de la ACA

El diseño es *mobile-first* y se adapta desde **360px** (menú lateral colapsable en botón hamburguesa), pasando por tablet hasta escritorio. Para las evidencias de la entrega, puedes abrir Chrome DevTools (`F12` -> Toggle device toolbar) y tomar capturas de `/auth`, `/`, `/cursos` y `/cursos/1` en anchos de `375px`, `768px` y `1280px`, tanto con sesión de `PROFESOR` como de `ESTUDIANTE` para mostrar los permisos en pantalla.
