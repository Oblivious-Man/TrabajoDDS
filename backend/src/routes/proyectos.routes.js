const { Router } = require('express');
const { listar, detalle } = require('../controllers/proyectos.controller');
const { autenticar } = require('../middlewares/auth.middleware');

const router = Router();

router.get('/', autenticar, listar);
router.get('/:id', autenticar, detalle);

module.exports = router;
