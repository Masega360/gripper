'use strict';

/**
 * IAStrategy - Clase base abstracta para proveedores de IA.
 * Todas las implementaciones concretas deben extender esta clase
 * e implementar los métodos analyzeImage, generateSCAD y getName.
 */
class IAStrategy {
  /**
   * @param {object} config - Configuración específica del provider
   */
  constructor(config = {}) {
    if (new.target === IAStrategy) {
      throw new Error('IAStrategy es una clase abstracta y no puede instanciarse directamente.');
    }
    this.config = config;
  }

  /**
   * Analiza una imagen para extraer dimensiones, puntos de agarre y forma general.
   * @param {Buffer} imageBuffer - Buffer de la imagen a analizar
   * @param {string} description - Descripción textual del usuario sobre el objeto
   * @returns {Promise<object>} Análisis estructurado del objeto
   */
  async analyzeImage(imageBuffer, description) {
    throw new Error(`analyzeImage() no implementado en ${this.constructor.name}`);
  }

  /**
   * Genera código OpenSCAD parametrizado a partir del análisis de la imagen.
   * @param {object} analysis - Resultado de analyzeImage()
   * @returns {Promise<string>} Código OpenSCAD generado
   */
  async generateSCAD(analysis) {
    throw new Error(`generateSCAD() no implementado en ${this.constructor.name}`);
  }

  /**
   * Retorna el nombre identificador del provider.
   * @returns {string}
   */
  getName() {
    throw new Error(`getName() no implementado en ${this.constructor.name}`);
  }

  /**
   * Valida que el análisis tenga la estructura mínima esperada.
   * @param {object} analysis
   * @returns {object} Análisis validado con defaults aplicados
   */
  validateAnalysis(analysis) {
    if (!analysis || typeof analysis !== 'object') {
      throw new Error('El análisis debe ser un objeto válido');
    }

    const validated = {
      dimensiones: analysis.dimensiones || { ancho: 50, alto: 30, profundidad: 20 },
      puntos_agarre: analysis.puntos_agarre || [{ tipo: 'borde', posicion: 'lateral', grosor_mm: 3 }],
      forma: analysis.forma || 'rectangular',
      material: analysis.material || 'desconocido',
      rigidez: analysis.rigidez || 'rígido',
      superficie: analysis.superficie || 'lisa',
      fuerza_agarre: analysis.fuerza_agarre || 'media',
      tipo_contacto: analysis.tipo_contacto || 'forma',
      notas: analysis.notas || '',
      raw_response: analysis.raw_response || null,
    };

    // Validar dimensiones numéricas positivas
    const { ancho, alto, profundidad } = validated.dimensiones;
    if (typeof ancho !== 'number' || ancho <= 0) validated.dimensiones.ancho = 50;
    if (typeof alto !== 'number' || alto <= 0) validated.dimensiones.alto = 30;
    if (typeof profundidad !== 'number' || profundidad <= 0) validated.dimensiones.profundidad = 20;

    return validated;
  }

  /**
   * Parsea JSON de una respuesta de texto del modelo.
   * @param {string} content - Texto de respuesta del modelo
   * @returns {object|null}
   */
  parseJSONFromResponse(content) {
    if (!content || typeof content !== 'string') return null;

    try {
      return JSON.parse(content);
    } catch (e) {
      // Intentar extraer JSON del texto
    }

    const jsonMatch = content.match(/```json\s*([\s\S]*?)```/) ||
                      content.match(/```\s*([\s\S]*?)```/) ||
                      content.match(/(\{[\s\S]*\})/);

    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1] || jsonMatch[0]);
      } catch (e) {
        // No se pudo parsear
      }
    }

    return null;
  }

  /**
   * Extrae código OpenSCAD de una respuesta de texto del modelo.
   * @param {string} content - Texto de respuesta del modelo
   * @returns {string|null}
   */
  extractSCADFromResponse(content) {
    if (!content || typeof content !== 'string') return null;

    const scadMatch = content.match(/```(?:openscad|scad)\s*([\s\S]*?)```/);
    if (scadMatch) return scadMatch[1].trim();

    const codeMatch = content.match(/```\s*([\s\S]*?)```/);
    if (codeMatch && codeMatch[1].includes('module')) return codeMatch[1].trim();

    if (content.includes('module') && content.includes('dovetail')) {
      return content.trim();
    }

    return null;
  }
}

module.exports = IAStrategy;
