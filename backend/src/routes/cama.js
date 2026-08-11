const express = require('express');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const config = require('../config');
const camaService = require('../services/cama');
const openscadService = require('../services/openscad');

// GET /api/cama/presets - devuelve presets de tamaño de cama
router.get('/presets', (req, res) => {
  res.json(camaService.getBedPresets());
});

// POST /api/cama/generar - genera cama de impresión STL con packer inteligente
router.post('/generar', async (req, res, next) => {
  try {
    const { piezas, cama, cama_size } = req.body;

    if (!piezas || !Array.isArray(piezas) || piezas.length === 0) {
      return res.status(400).json({
        error: 'Se requiere un array de piezas',
      });
    }

    // Soportar ambos formatos: {cama: {width, depth, margin}} y {cama_size: [w,h]}
    let camaSize, spacing, copies;
    if (cama && typeof cama === 'object') {
      camaSize = { width: cama.width || 220, depth: cama.depth || 220 };
      spacing = cama.margin || 5;
      copies = cama.copies || 1;
    } else if (cama_size) {
      camaSize = Array.isArray(cama_size) ? { width: cama_size[0], depth: cama_size[1] } : cama_size;
      spacing = 5;
      copies = 1;
    } else {
      camaSize = { width: 220, depth: 220 };
      spacing = 5;
      copies = 1;
    }

    const timestamp = Date.now();
    const camaId = `cama_${timestamp}`;

    // Generar layout con packer inteligente
    const layoutResult = camaService.generateLayout(piezas, camaSize, { spacing, copies });

    // Crear directorio de output si no existe
    if (!fs.existsSync(config.outputDir)) {
      fs.mkdirSync(config.outputDir, { recursive: true });
    }

    // Generar .scad y .stl para cada cama
    const generatedFiles = [];
    for (let i = 0; i < layoutResult.totalBeds; i++) {
      const bedId = layoutResult.totalBeds === 1 ? camaId : `${camaId}_bed${i + 1}`;
      const scadContent = camaService.generateScad(layoutResult, null, i);
      const scadPath = path.join(config.outputDir, `${bedId}.scad`);
      fs.writeFileSync(scadPath, scadContent);

      const stlPath = path.join(config.outputDir, `${bedId}.stl`);
      await openscadService.generateSTL(scadPath, stlPath);

      generatedFiles.push({
        bedIndex: i,
        id: bedId,
        stl_url: `/output/${bedId}.stl`,
        scad_url: `/output/${bedId}.scad`,
        piezas_en_cama: layoutResult.layouts[i].items.length,
      });
    }

    res.json({
      id: camaId,
      archivo: `${camaId}.stl`,
      stl_url: `/output/${camaId}.stl`,
      total_camas: layoutResult.totalBeds,
      piezas_colocadas: layoutResult.piecesPlaced,
      piezas_totales: layoutResult.totalPieces,
      overflow: layoutResult.overflow,
      cama_size: camaSize,
      spacing,
      layout: layoutResult.layouts,
      archivos: generatedFiles,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/cama/download/:archivo - descargar archivo generado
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

module.exports = router;
