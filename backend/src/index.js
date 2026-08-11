const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const config = require('./config');
const catalogoRoutes = require('./routes/catalogo');
const ensambleRoutes = require('./routes/ensambles');
const camaRoutes = require('./routes/cama');
const exportRoutes = require('./routes/export');
const iaRoutes = require('./routes/ia');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos STL generados
app.use('/output', express.static(config.outputDir));

// Rutas
app.use('/api/catalogo', catalogoRoutes);
app.use('/api/ensamble', ensambleRoutes);
app.use('/api/cama', camaRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/ia', iaRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Manejo de errores global
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
  });
});

app.listen(config.port, () => {
  console.log(`Gripper Backend corriendo en puerto ${config.port}`);
  console.log(`Output dir: ${config.outputDir}`);
});
