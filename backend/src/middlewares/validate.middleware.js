function validarCuerpo(campos) {
  return (req, res, next) => {
    const faltantes = campos.filter(c => req.body[c] === undefined || req.body[c] === '');
    if (faltantes.length) {
      return res.status(400).json({ error: `Campos requeridos faltantes: ${faltantes.join(', ')}` });
    }
    next();
  };
}

module.exports = { validarCuerpo };
