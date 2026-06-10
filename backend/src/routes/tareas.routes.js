const { Router } = require('express');
const ctrl = require('../controllers/tareas.controller');
const { autenticar, autorizar } = require('../middlewares/auth.middleware');
const { validarCuerpo } = require('../middlewares/validate.middleware');

const router = Router();

router.get('/', autenticar, ctrl.listar);
router.get('/resumen', autenticar, autorizar('admin', 'lider'), ctrl.resumen);
router.get('/:id', autenticar, ctrl.detalle);
router.get('/:id/historial', autenticar, ctrl.historial);

router.post(
  '/',
  autenticar,
  autorizar('admin', 'lider'),
  validarCuerpo(['proyectoId', 'titulo', 'descripcion', 'responsableId', 'prioridad', 'fechaLimite']),
  ctrl.crear
);

router.put('/:id', autenticar, ctrl.editar);

router.patch('/:id/iniciar', autenticar, ctrl.iniciar);
router.patch('/:id/bloquear', autenticar, ctrl.bloquear);
router.patch('/:id/cancelar', autenticar, autorizar('admin', 'lider'), ctrl.cancelar);
router.patch('/:id/finalizar', autenticar, autorizar('admin', 'lider'), ctrl.finalizar);

module.exports = router;
