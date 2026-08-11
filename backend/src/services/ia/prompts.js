'use strict';

/**
 * Prompts compartidos para todas las strategies de IA del sistema Gripper.
 * Específicos para el sistema de gripper modular con interfaz dovetail.
 */

/**
 * Prompt para análisis de imagen con modelo de visión.
 * @param {string} description - Descripción del usuario sobre el objeto
 * @returns {string}
 */
function getVisionPrompt(description) {
  return `Eres un ingeniero mecánico especializado en diseño de grippers robóticos modulares.
Analiza esta imagen de un objeto que necesita ser sujetado por un gripper personalizado.

CONTEXTO DEL SISTEMA:
- Sistema: Gripper modular con interface tipo dovetail (cola de milano)
- Cada pieza se conecta al brazo robótico mediante dovetail_male() en su base
- Las piezas se imprimen en 3D (PLA/PETG, resolución 0.2mm)
- Tolerancia estándar: 0.3mm para encaje de objetos

ANALIZA Y PROPORCIONA:

1. DIMENSIONES ESTIMADAS (mm): ancho, alto, profundidad
2. FORMA GENERAL: cilíndrico, rectangular, irregular, esférico, cónico, plano
3. PUNTOS DE AGARRE (hasta 3): tipo, posición, grosor_mm, ángulo de contacto
4. MATERIAL ESTIMADO: material, rigidez (rígido/semi-flexible/flexible), superficie (lisa/rugosa/texturizada)
5. RECOMENDACIONES: fuerza de agarre (baja/media/alta), tipo contacto (fricción/forma/pinza)

Descripción del usuario: ${description || 'Sin descripción adicional'}

RESPONDE EXCLUSIVAMENTE en JSON válido:
{
  "dimensiones": {"ancho": X, "alto": Y, "profundidad": Z},
  "forma": "tipo_forma",
  "puntos_agarre": [{"tipo": "...", "posicion": "...", "grosor_mm": X, "angulo": 0}],
  "material": "...",
  "rigidez": "...",
  "superficie": "...",
  "fuerza_agarre": "media",
  "tipo_contacto": "forma",
  "notas": "observaciones adicionales"
}`;
}

/**
 * Prompt para generación de código OpenSCAD.
 * @param {object} analysis - Resultado del análisis de imagen
 * @param {string} description - Descripción original del usuario
 * @returns {string}
 */
function getSCADGenerationPrompt(analysis, description) {
  const dim = analysis.dimensiones || { ancho: 50, alto: 30, profundidad: 20 };
  const agarre = analysis.puntos_agarre || [];
  const forma = analysis.forma || 'rectangular';

  return `Eres un experto en OpenSCAD para grippers robóticos.
Genera código OpenSCAD completo para un adaptador de gripper personalizado.

SISTEMA GRIPPER:
- Interface: dovetail_male() en la base (cola de milano, 20mm ancho, 8mm alto, 60°)
- Se construye SOBRE el dovetail (eje Z positivo)
- Material impresión: PLA/PETG, pared mínima 2mm, layer 0.2mm
- Tolerancia encaje: 0.3mm por lado

OBJETO A SUJETAR:
- Dimensiones: ${dim.ancho}mm × ${dim.alto}mm × ${dim.profundidad}mm
- Forma: ${forma}
- Puntos de agarre: ${JSON.stringify(agarre)}
- Material: ${analysis.material || 'desconocido'}
- Rigidez: ${analysis.rigidez || 'rígido'}
- Superficie: ${analysis.superficie || 'lisa'}
- Fuerza agarre: ${analysis.fuerza_agarre || 'media'}
- Tipo contacto: ${analysis.tipo_contacto || 'forma'}
- Descripción: ${description || 'Adaptador custom'}

REQUISITOS:
1. include <../common/dovetail.scad> al inicio
2. Parámetros como variables al inicio
3. dovetail_male() como base de conexión
4. difference() para cavidad del objeto
5. Comentarios en español
6. Sin voladizos >45°
7. Módulo principal: adaptador_custom()

TEMPLATE:
\`\`\`openscad
// Pieza custom - Sistema Gripper
// Descripción: [desc]
include <../common/dovetail.scad>;

// === PARÁMETROS ===
objeto_ancho = XX;
objeto_alto = XX;
objeto_profundidad = XX;
pared = 2.5;
tolerancia = 0.3;

module adaptador_custom() {
  dovetail_male();
  // cuerpo de agarre sobre el dovetail
}

adaptador_custom();
\`\`\`

Genera código completo y funcional. Responde SOLO con código en bloque \`\`\`openscad ... \`\`\``;
}

module.exports = {
  getVisionPrompt,
  getSCADGenerationPrompt,
};
