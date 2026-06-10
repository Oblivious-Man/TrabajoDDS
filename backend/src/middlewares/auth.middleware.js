const jwt = require('jsonwebtoken');
const { readCollection } = require('../utils/fileDb');

const JWT_SECRET = process.env.JWT_SECRET || 'dds-secret-2026';

function autenticar(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token no proporcionado' });
  }
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const usuarios = readCollection('usuarios');
    const usuario = usuarios.find(u => u.id === payload.id);
    if (!usuario || !usuario.activo) {
      return res.status(401).json({ error: 'Usuario inactivo o inexistente' });
    }
    req.usuario = { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol };
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

function autorizar(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) {
      return res.status(403).json({ error: 'No tiene permisos para realizar esta acción' });
    }
    next();
  };
}

module.exports = { autenticar, autorizar, JWT_SECRET };
