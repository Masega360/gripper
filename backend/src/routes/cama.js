const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const config = require('../config');
const camaService = require('../services/cama');
const openscadService = require('../services/openscad');

// POST /api/cama - genera cama de impresion STL con las piezas seleccionadas
router.post('/', async (req, res, next) => {
  try {
    const { piezas, cama_size } = req.body;

    if (!piezas || !Array.isArray(piezas) || piezas.length === 0) {
      return res.status(400).json({
        error: 'Se requiere un array de piezas',
      });
    }

    const size = cama_size || [220, 220];
    const timestamp = Date.now();
    const camaId = `cama_${timestamp}`;

    // Generar layout de piezas en la cama
    const layout = camaService.generateLayout(piezas, size);

    // Crear archivo .scad con el layout
    const scadContent = camaService.generateScad(layout, size);

    if (!fs.existsSync(config.outputDir)) {
      fs.mkdirSync(config.outputDir, { recursive: true });
    }

    const scadPath = path.join(config.outputDir, `${camaId}.scad`);
    fs.writeFileSync(scadPath, scadContent);

    // Generar STL
    const stlPath = path.join(config.outputDir, `${camaId}.stl`);
    await openscadService.generateSTL(scadPath, stlPath);

    res.json({
      id: camaId,
      stl_url: `/output/${camaId}.stl`,
      scad_url: `/output/${camaId}.scad`,
      layout: layout,
      cama_size: size,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
