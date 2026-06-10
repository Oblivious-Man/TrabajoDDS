const PRIORIDADES = ['baja', 'media', 'alta', 'critica'];
const ESTADOS = ['pendiente', 'en_progreso', 'bloqueada', 'finalizada', 'cancelada'];
const ROLES = ['colaborador', 'lider', 'admin'];

// Transiciones válidas: desde -> [destinos posibles]
const TRANSICIONES = {
  pendiente: ['en_progreso', 'cancelada'],
  en_progreso: ['bloqueada', 'finalizada', 'cancelada'],
  bloqueada: ['en_progreso', 'cancelada'],
  finalizada: [],
  cancelada: [],
};

const ESTADOS_FINALES = ['finalizada', 'cancelada'];

module.exports = { PRIORIDADES, ESTADOS, ROLES, TRANSICIONES, ESTADOS_FINALES };
