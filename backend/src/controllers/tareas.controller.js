const tareasService = require('../services/tareas.service');

function listar(req, res, next) {
  try {
    const resultado = tareasService.listarTareas(req.query);
    res.json(resultado);
  } catch (err) {
    next(err);
  }
}

function resumen(req, res, next) {
  try {
    res.json(tareasService.obtenerResumen());
  } catch (err) {
    next(err);
  }
}

function detalle(req, res, next) {
  try {
    res.json(tareasService.obtenerTarea(req.params.id));
  } catch (err) {
    next(err);
  }
}

function historial(req, res, next) {
  try {
    res.json(tareasService.obtenerHistorial(req.params.id));
  } catch (err) {
    next(err);
  }
}

function crear(req, res, next) {
  try {
    const tarea = tareasService.crearTarea(req.body, req.usuario.id);
    res.status(201).json(tarea);
  } catch (err) {
    next(err);
  }
}

function editar(req, res, next) {
  try {
    const tarea = tareasService.editarTarea(req.params.id, req.body, req.usuario);
    res.json(tarea);
  } catch (err) {
    next(err);
  }
}

function iniciar(req, res, next) {
  try {
    res.json(tareasService.cambiarEstado(req.params.id, 'en_progreso', req.usuario));
  } catch (err) {
    next(err);
  }
}

function bloquear(req, res, next) {
  try {
    res.json(tareasService.cambiarEstado(req.params.id, 'bloqueada', req.usuario));
  } catch (err) {
    next(err);
  }
}

function cancelar(req, res, next) {
  try {
    res.json(tareasService.cambiarEstado(req.params.id, 'cancelada', req.usuario));
  } catch (err) {
    next(err);
  }
}

function finalizar(req, res, next) {
  try {
    res.json(tareasService.cambiarEstado(req.params.id, 'finalizada', req.usuario));
  } catch (err) {
    next(err);
  }
}

module.exports = { listar, resumen, detalle, historial, crear, editar, iniciar, bloquear, cancelar, finalizar };
