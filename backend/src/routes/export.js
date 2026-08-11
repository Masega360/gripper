const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const config = require('../config');
const openscadService = require('../services/openscad');

/**
 * POST /api/export/:piezaId - genera y devuelve STL de una sola pieza
 */
router.post('/:piezaId', async (req, res, next) => {
  try {
    const { piezaId } = req.params;
    const { id, nombre, capa, parametros } = req.body;

    if (!piezaId) {
      return res.status(400).json({ error: 'Se requiere piezaId' });
    }

    const pieceId = id || piezaId;
    const timestamp = Date.now();
    const exportId = `export_${pieceId}_${timestamp}`;

    // Generar contenido .scad para la pieza individual
    const scadContent = generatePieceScad(pieceId, capa, nombre, parametros || {});

    // Crear directorio de salida si no existe
    if (!fs.existsSync(config.outputDir)) {
      fs.mkdirSync(config.outputDir, { recursive: true });
    }

    const scadPath = path.join(config.outputDir, `${exportId}.scad`);
    fs.writeFileSync(scadPath, scadContent);

    const stlPath = path.join(config.outputDir, `${exportId}.stl`);

    // Convertir parametros a formato OpenSCAD -D
    const scadParams = {};
    if (parametros && typeof parametros === 'object') {
      Object.entries(parametros).forEach(([key, value]) => {
        scadParams[key] = value;
      });
    }

    await openscadService.generateSTL(scadPath, stlPath, scadParams);

    res.json({
      id: exportId,
      pieza: pieceId,
      stl_url: `/output/${exportId}.stl`,
      scad_url: `/output/${exportId}.scad`,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Genera el código .scad para una pieza individual con sus parámetros
 */
function generatePieceScad(pieceId, capa, nombre, parametros) {
  const capaDir = capa ? `capa${capa}` : 'capa1';

  const lines = [
    `// Pieza individual: ${nombre || pieceId}`,
    `// Capa: ${capa || 'N/A'}`,
    `// Generado: ${new Date().toISOString()}`,
    '',
    'include <../common/dovetail.scad>;',
    '',
  ];

  // Agregar variables de parámetros
  if (parametros && Object.keys(parametros).length > 0) {
    lines.push('// Parámetros personalizados');
    Object.entries(parametros).forEach(([key, value]) => {
      if (typeof value === 'string') {
        lines.push(`${key} = "${value}";`);
      } else {
        lines.push(`${key} = ${value};`);
      }
    });
    lines.push('');
  }

  lines.push(`use <../${capaDir}/${pieceId}.scad>;`);
  lines.push('');
  lines.push(`${pieceId}();`);

  return lines.join('\n');
}

module.exports = router;
