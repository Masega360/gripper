const path = require('path');
require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3001,
  openscadPath: process.env.OPENSCAD_PATH || 'openscad',
  outputDir: path.resolve(process.env.OUTPUT_DIR || './output'),
  visionApiKey: process.env.VISION_API_KEY || '',
  visionApiUrl: process.env.VISION_API_URL || '',
  catalogoPath: path.resolve(__dirname, '../../catalogo/catalogo.json'),
  scadDir: path.resolve(__dirname, '../../scad'),
};
