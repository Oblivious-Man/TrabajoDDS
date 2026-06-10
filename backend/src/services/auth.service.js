const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { readCollection, writeCollection } = require('../utils/fileDb');
const { JWT_SECRET } = require('../middlewares/auth.middleware');

async function registrar({ nombre, email, password, rol }) {
  const usuarios = readCollection('usuarios');
  if (usuarios.find(u => u.email === email)) {
    const err = new Error('El email ya está registrado');
    err.status = 400;
    throw err;
  }
  const rolesValidos = ['colaborador', 'lider', 'admin'];
  const rolFinal = rolesValidos.includes(rol) ? rol : 'colaborador';
  const passwordHash = await bcrypt.hash(password, 10);
  const nuevo = {
    id: `usr-${uuidv4().split('-')[0]}`,
    nombre,
    email,
    passwordHash,
    rol: rolFinal,
    activo: true,
  };
  usuarios.push(nuevo);
  writeCollection('usuarios', usuarios);
  const { passwordHash: _, ...sinHash } = nuevo;
  return sinHash;
}

async function login({ email, password }) {
  const usuarios = readCollection('usuarios');
  const usuario = usuarios.find(u => u.email === email);
  if (!usuario || !usuario.activo) {
    const err = new Error('Credenciales inválidas');
    err.status = 401;
    throw err;
  }
  const valida = await bcrypt.compare(password, usuario.passwordHash);
  if (!valida) {
    const err = new Error('Credenciales inválidas');
    err.status = 401;
    throw err;
  }
  const payload = { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });
  return { token, usuario: payload };
}

module.exports = { registrar, login };
