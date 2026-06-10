const proyectosService = require('../services/proyectos.service');
const { readCollection } = require('../utils/fileDb');

function listar(req, res, next) {
  try {
    const proyectos = proyectosService.listarProyectos();
    const usuarios = readCollection('usuarios');
    const resultado = proyectos.map(p => ({
      ...p,
      integrantesDetalle: p.integrantes.map(uid => {
        const u = usuarios.find(u => u.id === uid);
        return u ? { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol } : { id: uid };
      }),
    }));
    res.json(resultado);
  } catch (err) {
    next(err);
  }
}

function detalle(req, res, next) {
  try {
    const proyecto = proyectosService.obtenerProyecto(req.params.id);
    res.json(proyecto);
  } catch (err) {
    next(err);
  }
}

module.exports = { listar, detalle };
