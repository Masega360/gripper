const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const config = require('../config');
const { getIAStrategy, AVAILABLE_PROVIDERS } = require('../services/ia');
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

// GET /api/ia/providers - Lista providers disponibles
router.get('/providers', (req, res) => {
  try {
    const strategy = getIAStrategy();
    res.json({
      current: strategy.getName(),
      available: AVAILABLE_PROVIDERS,
    });
  } catch (err) {
    res.json({
      current: null,
      available: AVAILABLE_PROVIDERS,
      error: err.message,
    });
  }
});

// POST /api/ia/generar - recibe imagen + descripcion, genera pieza custom
router.post('/generar', upload.single('imagen'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Se requiere una imagen' });
    }

    const descripcion = req.body.descripcion || '';
    const imagePath = req.file.path;

    // Obtener strategy de IA
    const ia = getIAStrategy();
    console.log(`[IA] Generando pieza con provider: ${ia.getName()}`);

    // Leer imagen como buffer
    const imageBuffer = fs.readFileSync(imagePath);

    // Paso 1: Analizar imagen
    console.log('[IA] Paso 1: Analizando imagen...');
    const analisis = await ia.analyzeImage(imageBuffer, descripcion);

    // Paso 2: Generar código OpenSCAD
    console.log('[IA] Paso 2: Generando código OpenSCAD...');
    const scadCode = await ia.generateSCAD(analisis);

    // Guardar el .scad generado
    const timestamp = Date.now();
    const piezaId = `custom_${timestamp}`;
    const scadPath = path.join(config.outputDir, `${piezaId}.scad`);
    fs.writeFileSync(scadPath, scadCode);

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
      provider: ia.getName(),
      scad_url: `/output/${piezaId}.scad`,
      stl_url: stlUrl,
      scad_code: scadCode,
      analisis,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
