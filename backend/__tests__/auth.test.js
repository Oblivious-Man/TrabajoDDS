const request = require('supertest');
const app = require('../src/app');
const { writeCollection } = require('../src/utils/fileDb');
const bcrypt = require('bcryptjs');

const usuariosBase = [
  {
    id: 'usr-test-admin',
    nombre: 'Admin Test',
    email: 'admin@test.com',
    passwordHash: bcrypt.hashSync('admin123', 10),
    rol: 'admin',
    activo: true,
  },
  {
    id: 'usr-test-colab',
    nombre: 'Colab Test',
    email: 'colab@test.com',
    passwordHash: bcrypt.hashSync('colab123', 10),
    rol: 'colaborador',
    activo: true,
  },
];

beforeEach(() => {
  writeCollection('usuarios', [...usuariosBase]);
});

describe('POST /api/auth/login', () => {
  it('login correcto devuelve token y usuario', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'admin123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.usuario.rol).toBe('admin');
  });

  it('login con password incorrecto devuelve 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'wrong' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  it('login con email inexistente devuelve 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'noexiste@test.com', password: 'any' });
    expect(res.status).toBe(401);
  });

  it('login sin campos requeridos devuelve 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/register', () => {
  it('registra un nuevo usuario correctamente', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ nombre: 'Nuevo User', email: 'nuevo@test.com', password: '123456' });
    expect(res.status).toBe(201);
    expect(res.body.usuario.email).toBe('nuevo@test.com');
    expect(res.body.usuario.passwordHash).toBeUndefined();
  });

  it('rechaza registro con email duplicado', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ nombre: 'Admin Dup', email: 'admin@test.com', password: '123456' });
    expect(res.status).toBe(400);
  });
});
