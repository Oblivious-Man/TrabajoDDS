const { v4: uuidv4 } = require('uuid');
const { readCollection, writeCollection } = require('../utils/fileDb');
const { PRIORIDADES, ESTADOS, TRANSICIONES, ESTADOS_FINALES } = require('../utils/constants');

function registrarHistorial(tareaId, usuarioId, accion, valorAnterior, valorNuevo) {
  const historial = readCollection('historial_tareas');
  historial.push({
    id: `hist-${uuidv4().split('-')[0]}`,
    tareaId,
    usuarioId,
    accion,
    fechaHora: new Date().toISOString(),
    valorAnterior: valorAnterior || null,
    valorNuevo: valorNuevo || null,
  });
  writeCollection('historial_tareas', historial);
}

function validarProyectoParaCrear(proyecto) {
  if (!proyecto) {
    const err = new Error('Proyecto inexistente');
    err.status = 404;
    throw err;
  }
  if (proyecto.estado === 'finalizado') {
    const err = new Error('No se pueden crear tareas en un proyecto finalizado');
    err.status = 400;
    throw err;
  }
  if (proyecto.estado === 'pausado') {
    const err = new Error('No se pueden crear tareas en un proyecto pausado');
    err.status = 400;
    throw err;
  }
}

function validarResponsable(proyecto, responsableId) {
  if (!proyecto.integrantes.includes(responsableId)) {
    const err = new Error('El responsable no pertenece al proyecto');
    err.status = 400;
    throw err;
  }
}

function validarPrioridad(prioridad) {
  if (!PRIORIDADES.includes(prioridad)) {
    const err = new Error(`Prioridad inválida. Valores permitidos: ${PRIORIDADES.join(', ')}`);
    err.status = 400;
    throw err;
  }
}

function validarEstado(estado) {
  if (!ESTADOS.includes(estado)) {
    const err = new Error(`Estado inválido. Valores permitidos: ${ESTADOS.join(', ')}`);
    err.status = 400;
    throw err;
  }
}

function validarTransicion(estadoActual, estadoNuevo) {
  const permitidos = TRANSICIONES[estadoActual] || [];
  if (!permitidos.includes(estadoNuevo)) {
    const err = new Error(
      `Transición de estado no permitida: ${estadoActual} -> ${estadoNuevo}. Permitidas: ${permitidos.join(', ') || 'ninguna'}`
    );
    err.status = 400;
    throw err;
  }
}

function listarTareas({ proyectoId, responsableId, estado, prioridad, page, limit, sortBy, order }) {
  let tareas = readCollection('tareas');

  if (proyectoId) tareas = tareas.filter(t => t.proyectoId === proyectoId);
  if (responsableId) tareas = tareas.filter(t => t.responsableId === responsableId);
  if (estado) tareas = tareas.filter(t => t.estado === estado);
  if (prioridad) tareas = tareas.filter(t => t.prioridad === prioridad);

  const camposOrdenables = ['titulo', 'prioridad', 'estado', 'fechaLimite', 'createdAt'];
  const campo = camposOrdenables.includes(sortBy) ? sortBy : 'createdAt';
  const dir = order === 'asc' ? 1 : -1;
  tareas.sort((a, b) => {
    if (a[campo] < b[campo]) return -1 * dir;
    if (a[campo] > b[campo]) return 1 * dir;
    return 0;
  });

  const total = tareas.length;
  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || total;
  const offset = (pageNum - 1) * limitNum;
  const paginadas = tareas.slice(offset, offset + limitNum);

  const hoy = new Date().toISOString().split('T')[0];
  const resultado = paginadas.map(t => ({
    ...t,
    vencida: t.fechaLimite < hoy && !ESTADOS_FINALES.includes(t.estado),
  }));

  return { total, page: pageNum, limit: limitNum, tareas: resultado };
}

function obtenerTarea(id) {
  const tareas = readCollection('tareas');
  const tarea = tareas.find(t => t.id === id);
  if (!tarea) {
    const err = new Error('Tarea no encontrada');
    err.status = 404;
    throw err;
  }
  const hoy = new Date().toISOString().split('T')[0];
  return { ...tarea, vencida: tarea.fechaLimite < hoy && !ESTADOS_FINALES.includes(tarea.estado) };
}

function crearTarea(datos, usuarioId) {
  const { proyectoId, titulo, descripcion, responsableId, prioridad, estado, fechaLimite } = datos;

  const proyectos = readCollection('proyectos');
  const proyecto = proyectos.find(p => p.id === proyectoId);

  validarProyectoParaCrear(proyecto);
  validarResponsable(proyecto, responsableId);
  validarPrioridad(prioridad);

  const estadoInicial = estado || 'pendiente';
  if (!['pendiente'].includes(estadoInicial)) {
    const err = new Error('El estado inicial de una tarea debe ser pendiente');
    err.status = 400;
    throw err;
  }

  const nuevaTarea = {
    id: `tar-${uuidv4().split('-')[0]}`,
    proyectoId,
    titulo,
    descripcion,
    responsableId,
    prioridad,
    estado: estadoInicial,
    fechaLimite,
    createdAt: new Date().toISOString(),
  };

  const tareas = readCollection('tareas');
  tareas.push(nuevaTarea);
  writeCollection('tareas', tareas);

  registrarHistorial(nuevaTarea.id, usuarioId, 'creacion', null, { estado: estadoInicial, prioridad });

  return nuevaTarea;
}

function editarTarea(id, cambios, usuario) {
  const tareas = readCollection('tareas');
  const idx = tareas.findIndex(t => t.id === id);
  if (idx === -1) {
    const err = new Error('Tarea no encontrada');
    err.status = 404;
    throw err;
  }
  const tarea = tareas[idx];

  if (ESTADOS_FINALES.includes(tarea.estado)) {
    const err = new Error('No se puede editar una tarea finalizada o cancelada');
    err.status = 400;
    throw err;
  }

  const proyectos = readCollection('proyectos');
  const proyecto = proyectos.find(p => p.id === tarea.proyectoId);
  if (proyecto && proyecto.estado === 'finalizado') {
    const err = new Error('No se pueden modificar tareas de un proyecto finalizado');
    err.status = 400;
    throw err;
  }

  const valorAnterior = {};
  const valorNuevo = {};

  if (cambios.responsableId !== undefined) {
    if (usuario.rol === 'colaborador') {
      const err = new Error('No tiene permisos para reasignar tareas');
      err.status = 403;
      throw err;
    }
    if (!proyecto.integrantes.includes(cambios.responsableId)) {
      const err = new Error('El responsable no pertenece al proyecto');
      err.status = 400;
      throw err;
    }
    valorAnterior.responsableId = tarea.responsableId;
    valorNuevo.responsableId = cambios.responsableId;
    tarea.responsableId = cambios.responsableId;
  }

  if (cambios.prioridad !== undefined) {
    if (usuario.rol === 'colaborador') {
      const err = new Error('No tiene permisos para cambiar la prioridad');
      err.status = 403;
      throw err;
    }
    validarPrioridad(cambios.prioridad);
    valorAnterior.prioridad = tarea.prioridad;
    valorNuevo.prioridad = cambios.prioridad;
    tarea.prioridad = cambios.prioridad;
  }

  if (cambios.titulo !== undefined) {
    valorAnterior.titulo = tarea.titulo;
    valorNuevo.titulo = cambios.titulo;
    tarea.titulo = cambios.titulo;
  }

  if (cambios.descripcion !== undefined) {
    valorAnterior.descripcion = tarea.descripcion;
    valorNuevo.descripcion = cambios.descripcion;
    tarea.descripcion = cambios.descripcion;
  }

  if (cambios.fechaLimite !== undefined) {
    if (usuario.rol === 'colaborador') {
      const err = new Error('No tiene permisos para cambiar la fecha límite');
      err.status = 403;
      throw err;
    }
    valorAnterior.fechaLimite = tarea.fechaLimite;
    valorNuevo.fechaLimite = cambios.fechaLimite;
    tarea.fechaLimite = cambios.fechaLimite;
  }

  tareas[idx] = tarea;
  writeCollection('tareas', tareas);

  if (Object.keys(valorNuevo).length) {
    registrarHistorial(id, usuario.id, 'edicion', valorAnterior, valorNuevo);
  }

  return tarea;
}

function cambiarEstado(id, nuevoEstado, usuario) {
  const tareas = readCollection('tareas');
  const idx = tareas.findIndex(t => t.id === id);
  if (idx === -1) {
    const err = new Error('Tarea no encontrada');
    err.status = 404;
    throw err;
  }
  const tarea = tareas[idx];

  validarTransicion(tarea.estado, nuevoEstado);

  // Colaborador solo puede mover sus propias tareas a en_progreso o bloqueada
  if (usuario.rol === 'colaborador') {
    if (tarea.responsableId !== usuario.id) {
      const err = new Error('No tiene permisos para cambiar el estado de esta tarea');
      err.status = 403;
      throw err;
    }
    if (!['en_progreso', 'bloqueada'].includes(nuevoEstado)) {
      const err = new Error('Un colaborador solo puede pasar tareas a en_progreso o bloqueada');
      err.status = 403;
      throw err;
    }
  }

  const estadoAnterior = tarea.estado;
  tarea.estado = nuevoEstado;
  tareas[idx] = tarea;
  writeCollection('tareas', tareas);

  registrarHistorial(id, usuario.id, 'cambio_estado', { estado: estadoAnterior }, { estado: nuevoEstado });

  return tarea;
}

function obtenerHistorial(tareaId) {
  const tareas = readCollection('tareas');
  if (!tareas.find(t => t.id === tareaId)) {
    const err = new Error('Tarea no encontrada');
    err.status = 404;
    throw err;
  }
  const historial = readCollection('historial_tareas');
  return historial.filter(h => h.tareaId === tareaId).sort((a, b) => b.fechaHora.localeCompare(a.fechaHora));
}

function obtenerResumen() {
  const tareas = readCollection('tareas');
  const hoy = new Date().toISOString().split('T')[0];

  const porEstado = ESTADOS.reduce((acc, e) => {
    acc[e] = tareas.filter(t => t.estado === e).length;
    return acc;
  }, {});

  const vencidas = tareas.filter(t => t.fechaLimite < hoy && !ESTADOS_FINALES.includes(t.estado));

  const porResponsable = tareas.reduce((acc, t) => {
    if (!acc[t.responsableId]) acc[t.responsableId] = 0;
    acc[t.responsableId]++;
    return acc;
  }, {});

  const criticas = tareas.filter(t => t.prioridad === 'critica' && !ESTADOS_FINALES.includes(t.estado)).length;

  return {
    porEstado,
    vencidas: vencidas.length,
    tareasVencidas: vencidas,
    porResponsable,
    criticas,
    total: tareas.length,
  };
}

module.exports = {
  listarTareas,
  obtenerTarea,
  crearTarea,
  editarTarea,
  cambiarEstado,
  obtenerHistorial,
  obtenerResumen,
};
