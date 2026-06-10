# Task Manager DDS — TP Previo Parcial 2 (3K4)

Aplicación full stack de seguimiento de tareas dentro de proyectos.

## Stack

- **Backend**: Node.js, Express, JWT, bcryptjs, persistencia en JSON
- **Frontend**: React + Vite, React Router, Axios

---

## Requisitos

- Node.js 18 o superior (recomendado: 20)

---

## Cómo ejecutar

### Backend

```bash
cd backend
npm install
node src/seed.js      # Cargar datos iniciales (obligatorio la primera vez)
npm run dev           # Modo desarrollo (nodemon) en puerto 3001
# o
npm start             # Producción
```

### Frontend

```bash
cd frontend
npm install
npm run dev           # Puerto 5173 con proxy a localhost:3001
```

Abrir [http://localhost:5173](http://localhost:5173)

---

## Usuarios de prueba (creados por el seed)

| Email               | Contraseña | Rol          |
|---------------------|------------|--------------|
| ana@dds.com         | admin123   | admin        |
| luis@dds.com        | lider123   | lider        |
| mica@dds.com        | colab123   | colaborador  |
| juan@dds.com        | colab123   | colaborador  |
| sara@dds.com        | colab123   | colaborador  |

---

## Ejecutar pruebas

```bash
cd backend
npm test
```

Cubre 26 casos: login, registro, listado/filtros, detalle, creación válida e inválida, permisos, transiciones de estado prohibidas.

---

## Endpoints principales

### Auth
| Método | Ruta                    | Descripción                    |
|--------|-------------------------|--------------------------------|
| POST   | /api/auth/register      | Registrar usuario              |
| POST   | /api/auth/login         | Login → devuelve JWT           |

### Proyectos (requieren JWT)
| Método | Ruta                    | Descripción                    |
|--------|-------------------------|--------------------------------|
| GET    | /api/proyectos          | Listar proyectos con integrantes|
| GET    | /api/proyectos/:id      | Detalle de proyecto            |

### Tareas (requieren JWT)
| Método | Ruta                        | Descripción                                       | Roles        |
|--------|-----------------------------|---------------------------------------------------|--------------|
| GET    | /api/tareas                 | Listar con filtros y paginación                   | Todos        |
| GET    | /api/tareas/resumen         | Resumen administrativo                            | admin, lider |
| GET    | /api/tareas/:id             | Detalle de tarea                                  | Todos        |
| GET    | /api/tareas/:id/historial   | Historial de cambios                              | Todos        |
| POST   | /api/tareas                 | Crear tarea                                       | admin, lider |
| PUT    | /api/tareas/:id             | Editar (título, desc, responsable, prioridad, fecha)| Según campo |
| PATCH  | /api/tareas/:id/iniciar     | pendiente → en_progreso                           | Todos*       |
| PATCH  | /api/tareas/:id/bloquear    | en_progreso → bloqueada                           | Todos*       |
| PATCH  | /api/tareas/:id/finalizar   | en_progreso → finalizada                          | admin, lider |
| PATCH  | /api/tareas/:id/cancelar    | cualquier estado → cancelada                      | admin, lider |

*colaborador solo puede mover sus propias tareas

### Query params para GET /api/tareas
- `proyectoId`, `responsableId`, `estado`, `prioridad` — filtros
- `page`, `limit` — paginación
- `sortBy` (titulo|prioridad|estado|fechaLimite|createdAt), `order` (asc|desc)

---

## Rutas frontend

| Ruta               | Descripción                              | Protección    |
|--------------------|------------------------------------------|---------------|
| /login             | Iniciar sesión                           | Pública       |
| /register          | Registro de usuario                      | Pública       |
| /tareas            | Listado con filtros y paginación         | Autenticado   |
| /tareas/nueva      | Crear nueva tarea                        | admin, lider  |
| /tareas/:id        | Detalle + historial + acciones de estado | Autenticado   |
| /tareas/:id/editar | Editar tarea existente                   | admin, lider  |
| /resumen           | Panel administrativo                     | admin, lider  |
| *                  | Página 404                               | —             |

---

## Responsable válido, prioridades y estados

**Responsable válido**: debe estar en el array `integrantes` del proyecto. Se valida en el servicio del backend.

**Prioridades**: `baja`, `media`, `alta`, `critica`

**Estados y transiciones permitidas**:
```
pendiente   → en_progreso
             cancelada
en_progreso → bloqueada
             finalizada
             cancelada
bloqueada   → en_progreso
             cancelada
finalizada  → (ninguna)
cancelada   → (ninguna)
```

---

## JWT, roles y permisos

El JWT se genera en el login y contiene: `id`, `nombre`, `email`, `rol`. **No contiene contraseña ni datos sensibles.**

Expiración: 8 horas.

| Rol          | Puede                                                                                       |
|--------------|---------------------------------------------------------------------------------------------|
| colaborador  | Ver todas las tareas; iniciar/bloquear sus propias tareas; editar descripción              |
| lider        | Todo lo anterior + crear tareas, reasignar, cambiar prioridad, finalizar, cancelar         |
| admin        | Igual que lider + acceso al resumen administrativo                                          |

Rutas protegidas devuelven:
- `401` si no hay token o es inválido
- `403` si el usuario no tiene permiso para la acción

---

## Reglas de negocio del dominio

1. No se puede crear tarea en proyecto finalizado o pausado
2. No se puede crear tarea si el responsable no es integrante del proyecto
3. No se puede editar una tarea finalizada o cancelada
4. Proyecto finalizado → no se pueden modificar sus tareas
5. Las transiciones de estado siguen el flujo definido (sin saltar pasos)
6. Colaborador solo puede mover sus propias tareas, solo a en_progreso o bloqueada
7. Tarea vencida = fechaLimite < hoy AND estado no es finalizada ni cancelada
8. El historial se registra automáticamente en creación, edición, reasignación y cambio de estado

---

## Estructura de carpetas

```
task-manager/
├── backend/
│   ├── src/
│   │   ├── app.js              # Express app
│   │   ├── server.js           # Entry point
│   │   ├── seed.js             # Datos iniciales
│   │   ├── data/               # Archivos JSON (persistencia)
│   │   ├── routes/             # auth, proyectos, tareas
│   │   ├── controllers/        # auth, proyectos, tareas
│   │   ├── services/           # Lógica de negocio
│   │   ├── middlewares/        # auth JWT, autorización, validación, errores
│   │   └── utils/              # fileDb, constants
│   └── __tests__/              # auth.test.js, tareas.test.js
└── frontend/
    └── src/
        ├── api/                # Axios + servicios por recurso
        ├── context/            # AuthContext
        ├── routes/             # ProtectedRoute
        ├── components/         # Navbar, FiltrosTareas, TareasTable, AccionesEstado
        └── pages/              # Login, Register, Tareas, Detalle, Form, Resumen, 404
```

---

## Persistencia

Los datos se guardan en archivos JSON en `backend/src/data/`. Persisten entre reinicios del servidor.

---

## Limitaciones conocidas

- No hay refresh token (el JWT expira a las 8 horas)
- No hay endpoint de CRUD de proyectos desde el frontend (se gestionan directamente en el JSON o via seed)
- El campo `responsableId` en el detalle muestra el ID, no el nombre (se puede mejorar con un endpoint adicional)
- Los tests resetean la colección entera antes de cada prueba usando `writeCollection`, lo cual es suficiente para tests de backend aislados
