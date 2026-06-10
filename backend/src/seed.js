const bcrypt = require('bcryptjs');
const { writeCollection } = require('./utils/fileDb');

const SALT = 10;

async function seed() {
  const usuarios = [
    {
      id: 'usr-001',
      nombre: 'Ana Gómez',
      email: 'ana@dds.com',
      passwordHash: await bcrypt.hash('admin123', SALT),
      rol: 'admin',
      activo: true,
    },
    {
      id: 'usr-002',
      nombre: 'Luis Pérez',
      email: 'luis@dds.com',
      passwordHash: await bcrypt.hash('lider123', SALT),
      rol: 'lider',
      activo: true,
    },
    {
      id: 'usr-003',
      nombre: 'Mica Torres',
      email: 'mica@dds.com',
      passwordHash: await bcrypt.hash('colab123', SALT),
      rol: 'colaborador',
      activo: true,
    },
    {
      id: 'usr-004',
      nombre: 'Juan Díaz',
      email: 'juan@dds.com',
      passwordHash: await bcrypt.hash('colab123', SALT),
      rol: 'colaborador',
      activo: true,
    },
    {
      id: 'usr-005',
      nombre: 'Sara López',
      email: 'sara@dds.com',
      passwordHash: await bcrypt.hash('colab123', SALT),
      rol: 'colaborador',
      activo: true,
    },
  ];

  const proyectos = [
    {
      id: 'proy-001',
      codigo: 'DDS-API',
      nombre: 'Portal de Alumnos',
      descripcion: 'Sistema interno de seguimiento académico',
      estado: 'activo',
      integrantes: ['usr-001', 'usr-002', 'usr-003', 'usr-004'],
    },
    {
      id: 'proy-002',
      codigo: 'DDS-MOB',
      nombre: 'App Mobile DDS',
      descripcion: 'Aplicación móvil para estudiantes',
      estado: 'activo',
      integrantes: ['usr-001', 'usr-002', 'usr-005'],
    },
    {
      id: 'proy-003',
      codigo: 'DDS-OPS',
      nombre: 'Infraestructura DevOps',
      descripcion: 'Configuración de CI/CD y despliegue',
      estado: 'pausado',
      integrantes: ['usr-002', 'usr-003', 'usr-004'],
    },
    {
      id: 'proy-004',
      codigo: 'DDS-OLD',
      nombre: 'Sistema Legado',
      descripcion: 'Proyecto terminado de migración',
      estado: 'finalizado',
      integrantes: ['usr-003', 'usr-004', 'usr-005'],
    },
  ];

  const now = new Date().toISOString();
  const tareas = [
    { id: 'tar-1001', proyectoId: 'proy-001', titulo: 'Implementar login', descripcion: 'Crear endpoint y pantalla de login', responsableId: 'usr-003', prioridad: 'alta', estado: 'finalizada', fechaLimite: '2026-05-10', createdAt: '2026-05-01T10:00:00' },
    { id: 'tar-1002', proyectoId: 'proy-001', titulo: 'Diseño de base de datos', descripcion: 'Modelar entidades principales', responsableId: 'usr-002', prioridad: 'critica', estado: 'finalizada', fechaLimite: '2026-05-15', createdAt: '2026-05-01T11:00:00' },
    { id: 'tar-1003', proyectoId: 'proy-001', titulo: 'Endpoints de tareas', descripcion: 'CRUD completo con validaciones', responsableId: 'usr-003', prioridad: 'alta', estado: 'en_progreso', fechaLimite: '2026-06-15', createdAt: '2026-05-10T09:00:00' },
    { id: 'tar-1004', proyectoId: 'proy-001', titulo: 'Frontend listado de tareas', descripcion: 'Pantalla con filtros y paginación', responsableId: 'usr-004', prioridad: 'media', estado: 'pendiente', fechaLimite: '2026-06-20', createdAt: '2026-05-12T10:00:00' },
    { id: 'tar-1005', proyectoId: 'proy-001', titulo: 'Pruebas de integración', descripcion: 'Tests con Jest y Supertest', responsableId: 'usr-003', prioridad: 'alta', estado: 'bloqueada', fechaLimite: '2026-06-01', createdAt: '2026-05-15T14:00:00' },
    { id: 'tar-1006', proyectoId: 'proy-001', titulo: 'Documentación API', descripcion: 'README y ejemplos de uso', responsableId: 'usr-004', prioridad: 'baja', estado: 'pendiente', fechaLimite: '2026-05-25', createdAt: '2026-05-18T09:00:00' },
    { id: 'tar-1007', proyectoId: 'proy-002', titulo: 'Setup React Native', descripcion: 'Configuración inicial del proyecto mobile', responsableId: 'usr-005', prioridad: 'critica', estado: 'finalizada', fechaLimite: '2026-05-20', createdAt: '2026-05-05T08:00:00' },
    { id: 'tar-1008', proyectoId: 'proy-002', titulo: 'Pantalla de inicio mobile', descripcion: 'Dashboard principal de la app', responsableId: 'usr-005', prioridad: 'alta', estado: 'en_progreso', fechaLimite: '2026-06-18', createdAt: '2026-05-22T10:00:00' },
    { id: 'tar-1009', proyectoId: 'proy-002', titulo: 'Integración con API REST', descripcion: 'Conectar frontend mobile con backend', responsableId: 'usr-002', prioridad: 'critica', estado: 'pendiente', fechaLimite: '2026-06-05', createdAt: '2026-05-25T11:00:00' },
    { id: 'tar-1010', proyectoId: 'proy-002', titulo: 'Push notifications', descripcion: 'Configurar FCM para notificaciones', responsableId: 'usr-005', prioridad: 'media', estado: 'cancelada', fechaLimite: '2026-06-10', createdAt: '2026-05-28T12:00:00' },
    { id: 'tar-1011', proyectoId: 'proy-003', titulo: 'Pipeline CI GitHub Actions', descripcion: 'Workflow para tests y deploy automático', responsableId: 'usr-002', prioridad: 'alta', estado: 'en_progreso', fechaLimite: '2026-05-30', createdAt: '2026-05-10T09:00:00' },
    { id: 'tar-1012', proyectoId: 'proy-003', titulo: 'Dockerizar backend', descripcion: 'Crear Dockerfile y docker-compose', responsableId: 'usr-003', prioridad: 'media', estado: 'pendiente', fechaLimite: '2026-05-28', createdAt: '2026-05-12T14:00:00' },
    { id: 'tar-1013', proyectoId: 'proy-003', titulo: 'Monitoreo con Grafana', descripcion: 'Dashboard de métricas de la app', responsableId: 'usr-004', prioridad: 'baja', estado: 'bloqueada', fechaLimite: '2026-06-05', createdAt: '2026-05-15T10:00:00' },
    { id: 'tar-1014', proyectoId: 'proy-001', titulo: 'Autenticación JWT', descripcion: 'Implementar refresh tokens y expiración', responsableId: 'usr-002', prioridad: 'critica', estado: 'pendiente', fechaLimite: '2026-06-12', createdAt: '2026-06-01T09:00:00' },
    { id: 'tar-1015', proyectoId: 'proy-002', titulo: 'Testing E2E mobile', descripcion: 'Tests con Detox para flujos principales', responsableId: 'usr-005', prioridad: 'media', estado: 'pendiente', fechaLimite: '2026-06-25', createdAt: '2026-06-01T10:00:00' },
  ];

  const historial = tareas.map((t, i) => ({
    id: `hist-${String(i + 1).padStart(3, '0')}`,
    tareaId: t.id,
    usuarioId: 'usr-001',
    accion: 'creacion',
    fechaHora: t.createdAt,
    valorAnterior: null,
    valorNuevo: { estado: t.estado, prioridad: t.prioridad },
  }));

  writeCollection('usuarios', usuarios);
  writeCollection('proyectos', proyectos);
  writeCollection('tareas', tareas);
  writeCollection('historial_tareas', historial);

  console.log('Seed completado: 5 usuarios, 4 proyectos, 15 tareas, historial inicial.');
}

seed().catch(console.error);
