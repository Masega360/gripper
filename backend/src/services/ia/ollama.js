'use strict';

const IAStrategy = require('./strategy');
const { getVisionPrompt, getSCADGenerationPrompt } = require('./prompts');

const DEFAULT_TIMEOUT = 60000;
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

/**
 * OllamaStrategy - Implementación local usando Ollama (Pi5 + Coral TPU).
 * Usa llava para visión y codellama para generación de código.
 */
class OllamaStrategy extends IAStrategy {
  constructor(config = {}) {
    super(config);
    this.host = config.host || process.env.OLLAMA_HOST || 'http://localhost:11434';
    this.visionModel = config.visionModel || process.env.OLLAMA_VISION_MODEL || 'llava';
    this.codeModel = config.codeModel || process.env.OLLAMA_CODE_MODEL || 'codellama';
    this.timeout = config.timeout || DEFAULT_TIMEOUT;
  }

  getName() {
    return 'ollama';
  }

  /**
   * Analiza una imagen enviándola como base64 al modelo de visión.
   * @param {Buffer} imageBuffer
   * @param {string} description
   * @returns {Promise<object>}
   */
  async analyzeImage(imageBuffer, description) {
    if (!Buffer.isBuffer(imageBuffer)) {
      throw new Error('imageBuffer debe ser un Buffer válido');
    }

    const imageBase64 = imageBuffer.toString('base64');
    const prompt = getVisionPrompt(description);

    const payload = {
      model: this.visionModel,
      prompt,
      images: [imageBase64],
      stream: false,
      options: { temperature: 0.2, num_predict: 2048 },
    };

    const response = await this._requestWithRetry('/api/generate', payload);
    const content = response.response || '';

    const parsed = this.parseJSONFromResponse(content);
    if (!parsed) {
      console.warn('[Ollama] No se pudo parsear JSON del análisis. Usando defaults.');
      return this.validateAnalysis({
        dimensiones: { ancho: 50, alto: 30, profundidad: 20 },
        puntos_agarre: [{ tipo: 'borde', posicion: 'lateral', grosor_mm: 3 }],
        forma: 'rectangular',
        material: 'desconocido',
        raw_response: content,
      });
    }

    return this.validateAnalysis(parsed);
  }

  /**
   * Genera código OpenSCAD usando el modelo de código.
   * @param {object} analysis
   * @returns {Promise<string>}
   */
  async generateSCAD(analysis) {
    const validated = this.validateAnalysis(analysis);
    const prompt = getSCADGenerationPrompt(validated, validated.notas || '');

    const payload = {
      model: this.codeModel,
      prompt,
      stream: false,
      options: { temperature: 0.3, num_predict: 4096 },
    };

    const response = await this._requestWithRetry('/api/generate', payload);
    const content = response.response || '';

    const scadCode = this.extractSCADFromResponse(content);
    if (!scadCode) {
      if (content.includes('module') || content.includes('include')) {
        return content.trim();
      }
      throw new Error('Ollama no generó código OpenSCAD válido');
    }

    return scadCode;
  }

  /**
   * Petición HTTP a Ollama con retry logic.
   */
  async _requestWithRetry(endpoint, payload) {
    const url = `${this.host}${endpoint}`;
    let lastError;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorBody = await response.text().catch(() => 'Sin detalle');
          throw new Error(`Ollama HTTP ${response.status}: ${errorBody}`);
        }

        return await response.json();
      } catch (err) {
        lastError = err;
        const isTimeout = err.name === 'AbortError';
        const isRetryable = isTimeout || (err.message && err.message.includes('ECONNREFUSED'));

        console.warn(
          `[Ollama] Intento ${attempt}/${MAX_RETRIES} fallido: ${err.message}` +
          (isTimeout ? ' (timeout)' : '')
        );

        if (attempt < MAX_RETRIES && isRetryable) {
          await new Promise((r) => setTimeout(r, RETRY_DELAY_MS * attempt));
        } else if (!isRetryable) {
          break;
        }
      }
    }

    throw new Error(
      `[Ollama] Todos los intentos fallaron. Último error: ${lastError.message}. ` +
      `¿Está Ollama corriendo en ${this.host}?`
    );
  }
}

module.exports = OllamaStrategy;
