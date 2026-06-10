const authService = require('../services/auth.service');

async function register(req, res, next) {
  try {
    const usuario = await authService.registrar(req.body);
    res.status(201).json({ usuario });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };
