const request = require('supertest');
const app = require('../src/app');
const { writeCollection } = require('../src/utils/fileDb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../src/middlewares/auth.middleware');

const usuarios = [
  { id: 'usr-admin', nombre: 'Admin', email: 'admin@t.com', passwordHash: bcrypt.hashSync('pass', 10), rol: 'admin', activo: true },
  { id: 'usr-lider', nombre: 'Lider', email: 'lider@t.com', passwordHash: bcrypt.hashSync('pass', 10), rol: 'lider', activo: true },
  { id: 'usr-colab', nombre: 'Colab', email: 'colab@t.com', passwordHash: bcrypt.hashSync('pass', 10), rol: 'colaborador', activo: true },
  { id: 'usr-otro', nombre: 'Otro', email: 'otro@t.com', passwordHash: bcrypt.hashSync('pass', 10), rol: 'colaborador', activo: true },
];

const proyectos = [
  { id: 'proy-activo', codigo: 'ACTIVO', nombre: 'Proyecto Activo', descripcion: 'Test', estado: 'activo', integrantes: ['usr-admin', 'usr-lider', 'usr-colab'] },
  { id: 'proy-pausado', codigo: 'PAUSADO', nombre: 'Proyecto Pausado', descripcion: 'Test', estado: 'pausado', integrantes: ['usr-colab'] },
  { id: 'proy-final', codigo: 'FINAL', nombre: 'Proyecto Finalizado', descripcion: 'Test', estado: 'finalizado', integrantes: ['usr-colab'] },
];

const tareasBase = [
  { id: 'tar-001', proyectoId: 'proy-activo', titulo: 'Tarea A', descripcion: 'Desc', responsableId: 'usr-colab', prioridad: 'alta', estado: 'pendiente', fechaLimite: '2026-12-31', createdAt: '2026-01-01T00:00:00' },
  { id: 'tar-002', proyectoId: 'proy-activo', titulo: 'Tarea B', descripcion: 'Desc', responsableId: 'usr-colab', prioridad: 'media', estado: 'en_progreso', fechaLimite: '2026-12-31', createdAt: '2026-01-02T00:00:00' },
  { id: 'tar-fin', proyectoId: 'proy-activo', titulo: 'Tarea Finalizada', descripcion: 'Desc', responsableId: 'usr-colab', prioridad: 'baja', estado: 'finalizada', fechaLimite: '2026-12-31', createdAt: '2026-01-03T00:00:00' },
];

function makeToken(usuario) {
  return jwt.sign({ id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }, JWT_SECRET, { expiresIn: '1h' });
}

const adminToken = makeToken(usuarios[0]);
const liderToken = makeToken(usuarios[1]);
const colabToken = makeToken(usuarios[2]);

beforeEach(() => {
  writeCollection('usuarios', [...usuarios]);
  writeCollection('proyectos', [...proyectos]);
  writeCollection('tareas', JSON.parse(JSON.stringify(tareasBase)));
  writeCollection('historial_tareas', []);
});

describe('GET /api/tareas', () => {
  it('lista tareas sin filtros con token válido', async () => {
    const res = await request(app).get('/api/tareas').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.tareas).toHaveLength(tareasBase.length);
    expect(res.body.total).toBe(tareasBase.length);
  });

  it('filtra por estado', async () => {
    const res = await request(app).get('/api/tareas?estado=pendiente').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.tareas.every(t => t.estado === 'pendiente')).toBe(true);
  });

  it('filtra por prioridad', async () => {
    const res = await request(app).get('/api/tareas?prioridad=alta').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.tareas.every(t => t.prioridad === 'alta')).toBe(true);
  });

  it('devuelve 401 sin token', async () => {
    const res = await request(app).get('/api/tareas');
    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });
});

describe('GET /api/tareas/:id', () => {
  it('devuelve detalle de tarea existente', async () => {
    const res = await request(app).get('/api/tareas/tar-001').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe('tar-001');
  });

  it('devuelve 404 para tarea inexistente', async () => {
    const res = await request(app).get('/api/tareas/no-existe').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });
});

describe('POST /api/tareas', () => {
  const payload = {
    proyectoId: 'proy-activo',
    titulo: 'Nueva Tarea',
    descripcion: 'Descripción test',
    responsableId: 'usr-colab',
    prioridad: 'media',
    fechaLimite: '2026-12-31',
  };

  it('admin puede crear tarea válida', async () => {
    const res = await request(app).post('/api/tareas').set('Authorization', `Bearer ${adminToken}`).send(payload);
    expect(res.status).toBe(201);
    expect(res.body.titulo).toBe('Nueva Tarea');
    expect(res.body.estado).toBe('pendiente');
  });

  it('rechaza si responsable no es integrante del proyecto', async () => {
    const res = await request(app)
      .post('/api/tareas')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...payload, responsableId: 'usr-otro' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/responsable/i);
  });

  it('rechaza prioridad inválida', async () => {
    const res = await request(app)
      .post('/api/tareas')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...payload, prioridad: 'urgente' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/prioridad/i);
  });

  it('rechaza estado inválido (se ignora el estado enviado si no es pendiente)', async () => {
    const res = await request(app)
      .post('/api/tareas')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...payload, estado: 'finalizada' });
    expect(res.status).toBe(400);
  });

  it('rechaza creación en proyecto finalizado', async () => {
    const res = await request(app)
      .post('/api/tareas')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...payload, proyectoId: 'proy-final', responsableId: 'usr-colab' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/finalizado/i);
  });

  it('rechaza creación en proyecto pausado', async () => {
    const res = await request(app)
      .post('/api/tareas')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...payload, proyectoId: 'proy-pausado', responsableId: 'usr-colab' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/pausado/i);
  });

  it('colaborador no puede crear tareas (403)', async () => {
    const res = await request(app).post('/api/tareas').set('Authorization', `Bearer ${colabToken}`).send(payload);
    expect(res.status).toBe(403);
    expect(res.body.error).toBeDefined();
  });

  it('devuelve 401 sin token', async () => {
    const res = await request(app).post('/api/tareas').send(payload);
    expect(res.status).toBe(401);
  });
});

describe('PATCH /api/tareas/:id/iniciar', () => {
  it('admin puede iniciar tarea pendiente', async () => {
    const res = await request(app).patch('/api/tareas/tar-001/iniciar').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('en_progreso');
  });

  it('rechaza transición inválida: finalizada -> en_progreso', async () => {
    const res = await request(app).patch('/api/tareas/tar-fin/iniciar').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/transición/i);
  });
});

describe('PATCH /api/tareas/:id/finalizar', () => {
  it('lider puede finalizar tarea en_progreso', async () => {
    const res = await request(app).patch('/api/tareas/tar-002/finalizar').set('Authorization', `Bearer ${liderToken}`);
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('finalizada');
  });

  it('colaborador no puede finalizar (403)', async () => {
    const res = await request(app).patch('/api/tareas/tar-002/finalizar').set('Authorization', `Bearer ${colabToken}`);
    expect(res.status).toBe(403);
  });
});

describe('GET /api/tareas/resumen', () => {
  it('admin puede ver resumen', async () => {
    const res = await request(app).get('/api/tareas/resumen').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.porEstado).toBeDefined();
    expect(res.body.total).toBeDefined();
  });

  it('colaborador no puede ver resumen (403)', async () => {
    const res = await request(app).get('/api/tareas/resumen').set('Authorization', `Bearer ${colabToken}`);
    expect(res.status).toBe(403);
  });
});
