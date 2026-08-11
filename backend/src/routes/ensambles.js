const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const config = require('../config');
const openscadService = require('../services/openscad');

// POST /api/ensamble - genera un ensamble STL
router.post('/', async (req, res, next) => {
  try {
    const { capa1, capa2, capa3, params } = req.body;

    if (!capa1 || !capa2 || !capa3) {
      return res.status(400).json({
        error: 'Se requieren capa1, capa2 y capa3',
      });
    }

    const timestamp = Date.now();
    const ensambleId = `ensamble_${timestamp}`;
    const scadContent = generateEnsambleScad(capa1, capa2, capa3, params || {});

    if (!fs.existsSync(config.outputDir)) {
      fs.mkdirSync(config.outputDir, { recursive: true });
    }

    const scadPath = path.join(config.outputDir, `${ensambleId}.scad`);
    fs.writeFileSync(scadPath, scadContent);

    const stlPath = path.join(config.outputDir, `${ensambleId}.stl`);
    await openscadService.generateSTL(scadPath, stlPath, params || {});

    res.json({
      id: ensambleId,
      stl_url: `/output/${ensambleId}.stl`,
      scad_url: `/output/${ensambleId}.scad`,
      piezas: { capa1, capa2, capa3 },
    });
  } catch (err) {
    next(err);
  }
});

function generateEnsambleScad(capa1, capa2, capa3, params) {
  const lines = [
    '// Ensamble generado automaticamente',
    '// Sistema de soporte modular con dovetail',
    '',
    'include <../common/dovetail.scad>;',
    '',
    `// Capa 3 (base/fijacion): ${capa3}`,
    `use <../capa3/${capa3}.scad>;`,
    '',
    `// Capa 2 (estructura/angulo): ${capa2}`,
    `use <../capa2/${capa2}.scad>;`,
    '',
    `// Capa 1 (agarre al objeto): ${capa1}`,
    `use <../capa1/${capa1}.scad>;`,
    '',
    '// Ensamble',
    `${capa3}();`,
    '',
    `translate([0, 0, ${params.altura_capa3 || 20}])`,
    `  ${capa2}();`,
    '',
    `translate([0, 0, ${(params.altura_capa3 || 20) + (params.altura_capa2 || 30)}])`,
    `  ${capa1}();`,
  ];
  return lines.join('\n');
}

module.exports = router;
