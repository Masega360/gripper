const { execFile } = require('child_process');
const path = require('path');
const fs = require('fs');
const config = require('../config');

/**
 * Genera un archivo STL a partir de un archivo .scad usando OpenSCAD CLI
 * @param {string} scadPath - Ruta al archivo .scad de entrada
 * @param {string} stlPath - Ruta donde se guardara el .stl generado
 * @param {object} params - Parametros opcionales para pasar con -D
 * @returns {Promise<string>} - Ruta al archivo STL generado
 */
function generateSTL(scadPath, stlPath, params = {}) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(scadPath)) {
      return reject(new Error(`Archivo .scad no encontrado: ${scadPath}`));
    }

    const outputDir = path.dirname(stlPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Construir argumentos del comando
    const args = ['-o', stlPath];

    // Agregar parametros como -D "variable=value"
    for (const [key, value] of Object.entries(params)) {
      if (typeof value === 'string') {
        args.push('-D', `${key}="${value}"`);
      } else {
        args.push('-D', `${key}=${value}`);
      }
    }

    args.push(scadPath);

    console.log(`[OpenSCAD] Ejecutando: ${config.openscadPath} ${args.join(' ')}`);

    execFile(config.openscadPath, args, { timeout: 60000 }, (error, stdout, stderr) => {
      if (error) {
        console.error('[OpenSCAD] Error:', stderr || error.message);
        return reject(new Error(`Error al generar STL: ${stderr || error.message}`));
      }

      if (!fs.existsSync(stlPath)) {
        return reject(new Error('OpenSCAD finalizo pero no genero el archivo STL'));
      }

      console.log(`[OpenSCAD] STL generado: ${stlPath}`);
      if (stderr) {
        console.warn('[OpenSCAD] Warnings:', stderr);
      }

      resolve(stlPath);
    });
  });
}

module.exports = { generateSTL };
