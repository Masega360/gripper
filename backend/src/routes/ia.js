const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const config = require('../config');
const iaService = require('../services/ia');
const openscadService = require('../services/openscad');

// Configurar multer para upload de imagenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(config.outputDir, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `foto_${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Formato de imagen no soportado. Usar JPEG, PNG o WebP.'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 },
});

// POST /api/ia/generar - recibe imagen + descripcion, genera pieza custom
router.post('/generar', upload.single('imagen'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Se requiere una imagen' });
    }

    const descripcion = req.body.descripcion || '';
    const imagePath = req.file.path;

    // Llamar al servicio de IA
    const resultado = await iaService.generarPiezaCustom(imagePath, descripcion);

    // Guardar el .scad generado
    const timestamp = Date.now();
    const piezaId = `custom_${timestamp}`;
    const scadPath = path.join(config.outputDir, `${piezaId}.scad`);
    fs.writeFileSync(scadPath, resultado.scadCode);

    // Intentar generar preview STL
    let stlUrl = null;
    try {
      const stlPath = path.join(config.outputDir, `${piezaId}.stl`);
      await openscadService.generateSTL(scadPath, stlPath);
      stlUrl = `/output/${piezaId}.stl`;
    } catch (stlErr) {
      console.warn('No se pudo generar preview STL:', stlErr.message);
    }

    res.json({
      id: piezaId,
      scad_url: `/output/${piezaId}.scad`,
      stl_url: stlUrl,
      scad_code: resultado.scadCode,
      analisis: resultado.analisis,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
