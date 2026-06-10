const { readCollection } = require('../utils/fileDb');

function listarProyectos() {
  return readCollection('proyectos');
}

function obtenerProyecto(id) {
  const proyectos = readCollection('proyectos');
  const proyecto = proyectos.find(p => p.id === id);
  if (!proyecto) {
    const err = new Error('Proyecto no encontrado');
    err.status = 404;
    throw err;
  }
  return proyecto;
}

module.exports = { listarProyectos, obtenerProyecto };
