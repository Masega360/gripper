const fs = require('fs');
const path = require('path');
const config = require('../config');

/**
 * Servicio de IA para generar piezas custom a partir de imagenes
 * Usa una API de vision para analizar la imagen y genera codigo OpenSCAD
 */

/**
 * Analiza una imagen y genera una pieza custom .scad
 * @param {string} imagePath - Ruta a la imagen subida
 * @param {string} descripcion - Descripcion textual del usuario
 * @returns {Promise<{scadCode: string, analisis: object}>}
 */
async function generarPiezaCustom(imagePath, descripcion) {
  if (!config.visionApiKey || !config.visionApiUrl) {
    throw new Error(
      'API de vision no configurada. Configurar VISION_API_KEY y VISION_API_URL en .env'
    );
  }

  // Leer imagen como base64
  const imageBuffer = fs.readFileSync(imagePath);
  const imageBase64 = imageBuffer.toString('base64');
  const mimeType = getMimeType(imagePath);

  // Prompt para el modelo de vision
  const prompt = buildVisionPrompt(descripcion);

  // Llamar a la API de vision
  const response = await fetch(config.visionApiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.visionApiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4-vision-preview',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${imageBase64}`,
              },
            },
          ],
        },
      ],
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Error de API de vision (${response.status}): ${errorBody}`);
  }

  const data = await response.json();
  const content = data.choices[0].message.content;

  // Parsear la respuesta del modelo
  const analisis = parseVisionResponse(content);
  const scadCode = generateScadFromAnalisis(analisis, descripcion);

  return { scadCode, analisis };
}

/**
 * Construye el prompt para el modelo de vision
 */
function buildVisionPrompt(descripcion) {
  return `Analiza esta imagen de un objeto/herramienta y proporciona:

1. DIMENSIONES ESTIMADAS: ancho, alto, profundidad en mm
2. PUNTOS DE AGARRE: describe las superficies o bordes donde se podria sujetar el objeto (forma, orientacion, grosor)
3. ADAPTADOR OPENSCAD: genera codigo OpenSCAD parametrizado para un adaptador que sujete este objeto. El adaptador DEBE usar dovetail_male() en su base para conectar al sistema modular.

Descripcion del usuario: ${descripcion || 'Sin descripcion adicional'}

Responde en formato JSON con esta estructura:
{
  "dimensiones": {"ancho": X, "alto": Y, "profundidad": Z},
  "puntos_agarre": [{"tipo": "...", "posicion": "...", "grosor_mm": X}],
  "scad_code": "// codigo OpenSCAD aqui"
}`;
}

/**
 * Parsea la respuesta del modelo de vision
 */
function parseVisionResponse(content) {
  try {
    // Intentar extraer JSON de la respuesta
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  } catch (e) {
    // Si no se puede parsear, devolver como texto
  }

  return {
    dimensiones: { ancho: 50, alto: 30, profundidad: 20 },
    puntos_agarre: [{ tipo: 'borde', posicion: 'lateral', grosor_mm: 3 }],
    raw_response: content,
  };
}

/**
 * Genera codigo .scad a partir del analisis de la IA
 */
function generateScadFromAnalisis(analisis, descripcion) {
  const dim = analisis.dimensiones || { ancho: 50, alto: 30, profundidad: 20 };

  // Si la IA ya genero codigo, usarlo
  if (analisis.scad_code) {
    return analisis.scad_code;
  }

  // Generar codigo por defecto basado en dimensiones
  return `// Pieza custom generada por IA
// Descripcion: ${descripcion || 'Adaptador custom'}
// Dimensiones estimadas: ${dim.ancho}x${dim.alto}x${dim.profundidad}mm

include <../common/dovetail.scad>;

// Parametros
objeto_ancho = ${dim.ancho};
objeto_alto = ${dim.alto};
objeto_profundidad = ${dim.profundidad};
pared = 2.5;
tolerancia = 0.3;

module adaptador_custom() {
  difference() {
    // Cuerpo del adaptador
    union() {
      // Base con dovetail para conexion al sistema
      dovetail_male();
      
      // Cuerpo de agarre
      translate([0, 0, 8])
        cube([objeto_ancho + pared*2, objeto_profundidad + pared*2, objeto_alto/2], center=true);
    }
    
    // Cavidad para el objeto
    translate([0, 0, 8 + pared])
      cube([objeto_ancho + tolerancia, objeto_profundidad + tolerancia, objeto_alto], center=true);
  }
}

adaptador_custom();
`;
}

/**
 * Determina el MIME type de una imagen por extension
 */
function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const types = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
  };
  return types[ext] || 'image/jpeg';
}

module.exports = { generarPiezaCustom };
