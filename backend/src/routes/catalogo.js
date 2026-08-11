const express = require('express');
const fs = require('fs');
const router = express.Router();
const config = require('../config');

// GET /api/catalogo - devuelve el catalogo completo
router.get('/', (req, res, next) => {
  try {
    const data = fs.readFileSync(config.catalogoPath, 'utf-8');
    const catalogo = JSON.parse(data);
    res.json(catalogo);
  } catch (err) {
    next(new Error(`No se pudo leer el catalogo: ${err.message}`));
  }
});

// GET /api/catalogo/:capa - piezas filtradas por capa (1, 2, 3)
router.get('/:capa', (req, res, next) => {
  try {
    const capa = parseInt(req.params.capa, 10);
    if (isNaN(capa) || capa < 1 || capa > 3) {
      return res.status(400).json({ error: 'Capa debe ser 1, 2 o 3' });
    }

    const data = fs.readFileSync(config.catalogoPath, 'utf-8');
    const catalogo = JSON.parse(data);

    // Filtrar piezas por capa
    const piezasCapa = catalogo.piezas
      ? catalogo.piezas.filter((p) => p.capa === capa)
      : [];

    res.json({ capa, piezas: piezasCapa });
  } catch (err) {
    next(new Error(`No se pudo leer el catalogo: ${err.message}`));
  }
});

module.exports = router;
