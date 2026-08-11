const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const config = require('../config');
const openscadService = require('../services/openscad');

// POST /api/ensamble/generar - genera un ensamble STL (formato nuevo con array de piezas)
router.post('/generar', async (req, res, next) => {
  try {
    const { piezas } = req.body;

    if (!piezas || !Array.isArray(piezas) || piezas.length === 0) {
      return res.status(400).json({
        error: 'Se requiere un array de piezas con al menos una pieza',
      });
    }

    // Extraer piezas por capa
    const capas = { 1: null, 2: null, 3: null };
    const allParams = {};
    piezas.forEach(p => {
      if (p.capa >= 1 && p.capa <= 3) {
        capas[p.capa] = p.id || p.nombre;
        if (p.parametros && typeof p.parametros === 'object') {
          Object.assign(allParams, p.parametros);
        }
      }
    });

    const timestamp = Date.now();
    const ensambleId = `ensamble_${timestamp}`;

    // Generar .scad
    const scadContent = generateEnsambleScad(
      capas[1],
      capas[2],
      capas[3],
      allParams,
      piezas
    );

    if (!fs.existsSync(config.outputDir)) {
      fs.mkdirSync(config.outputDir, { recursive: true });
    }

    const scadPath = path.join(config.outputDir, `${ensambleId}.scad`);
    fs.writeFileSync(scadPath, scadContent);

    const stlPath = path.join(config.outputDir, `${ensambleId}.stl`);
    await openscadService.generateSTL(scadPath, stlPath, allParams);

    res.json({
      id: ensambleId,
      archivo: `${ensambleId}.stl`,
      stl_url: `/output/${ensambleId}.stl`,
      scad_url: `/output/${ensambleId}.scad`,
      piezas: capas,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/ensamble - genera un ensamble STL (formato legacy)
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
      archivo: `${ensambleId}.stl`,
      stl_url: `/output/${ensambleId}.stl`,
      scad_url: `/output/${ensambleId}.scad`,
      piezas: { capa1, capa2, capa3 },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/ensamble/download/:archivo - descargar archivo generado
router.get('/download/:archivo', (req, res, next) => {
  try {
    const { archivo } = req.params;
    const filePath = path.join(config.outputDir, archivo);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Archivo no encontrado' });
    }

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${archivo}"`);
    res.sendFile(filePath);
  } catch (err) {
    next(err);
  }
});

function generateEnsambleScad(capa1, capa2, capa3, params, piezasArray) {
  const lines = [
    '// Ensamble generado automaticamente',
    '// Sistema de soporte modular con dovetail',
    '',
    'include <../common/dovetail.scad>;',
    '',
  ];

  // Agregar variables de parámetros personalizados
  if (params && Object.keys(params).length > 0) {
    lines.push('// Parámetros personalizados');
    Object.entries(params).forEach(([key, value]) => {
      if (typeof value === 'string') {
        lines.push(`${key} = "${value}";`);
      } else {
        lines.push(`${key} = ${value};`);
      }
    });
    lines.push('');
  }

  if (capa3) {
    lines.push(`// Capa 3 (base/fijacion): ${capa3}`);
    lines.push(`use <../capa3/${capa3}.scad>;`);
    lines.push('');
  }

  if (capa2) {
    lines.push(`// Capa 2 (estructura/angulo): ${capa2}`);
    lines.push(`use <../capa2/${capa2}.scad>;`);
    lines.push('');
  }

  if (capa1) {
    lines.push(`// Capa 1 (agarre al objeto): ${capa1}`);
    lines.push(`use <../capa1/${capa1}.scad>;`);
    lines.push('');
  }

  lines.push('// Ensamble');
  if (capa3) {
    lines.push(`${capa3}();`);
    lines.push('');
  }

  if (capa2) {
    lines.push(`translate([0, 0, ${params.altura_capa3 || 20}])`);
    lines.push(`  ${capa2}();`);
    lines.push('');
  }

  if (capa1) {
    lines.push(`translate([0, 0, ${(params.altura_capa3 || 20) + (params.altura_capa2 || 30)}])`);
    lines.push(`  ${capa1}();`);
  }

  return lines.join('\n');
}

module.exports = router;
