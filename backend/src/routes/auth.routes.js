const { Router } = require('express');
const { register, login } = require('../controllers/auth.controller');
const { validarCuerpo } = require('../middlewares/validate.middleware');

const router = Router();

router.post('/register', validarCuerpo(['nombre', 'email', 'password']), register);
router.post('/login', validarCuerpo(['email', 'password']), login);

module.exports = router;
