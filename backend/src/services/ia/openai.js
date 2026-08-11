'use strict';

const IAStrategy = require('./strategy');
const { getVisionPrompt, getSCADGenerationPrompt } = require('./prompts');

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const DEFAULT_TIMEOUT = 60000;

/**
 * OpenAIStrategy - GPT-4 Vision para análisis + GPT-4 para código.
 */
class OpenAIStrategy extends IAStrategy {
  constructor(config = {}) {
    super(config);
    this.apiKey = config.apiKey || process.env.OPENAI_API_KEY;
    this.visionModel = config.visionModel || process.env.OPENAI_VISION_MODEL || 'gpt-4o';
    this.codeModel = config.codeModel || process.env.OPENAI_CODE_MODEL || 'gpt-4o';
    this.timeout = config.timeout || DEFAULT_TIMEOUT;

    if (!this.apiKey) {
      throw new Error('OPENAI_API_KEY no configurada. Agregar al archivo .env');
    }
  }

  getName() {
    return 'openai';
  }

  /**
   * Analiza una imagen usando GPT-4 Vision.
   */
  async analyzeImage(imageBuffer, description) {
    if (!Buffer.isBuffer(imageBuffer)) {
      throw new Error('imageBuffer debe ser un Buffer válido');
    }

    const imageBase64 = imageBuffer.toString('base64');
    const mimeType = this._detectMimeType(imageBuffer);
    const prompt = getVisionPrompt(description);

    const payload = {
      model: this.visionModel,
      messages: [
        {
          role: 'system',
          content: 'Eres un ingeniero mecánico experto en grippers robóticos. Responde en JSON válido.',
        },
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${imageBase64}`,
                detail: 'high',
              },
            },
          ],
        },
      ],
      max_tokens: 2048,
      temperature: 0.2,
    };

    const data = await this._request(payload);
    const content = data.choices?.[0]?.message?.content || '';

    const parsed = this.parseJSONFromResponse(content);
    if (!parsed) {
      console.warn('[OpenAI] No se pudo parsear JSON del análisis.');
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
   * Genera código OpenSCAD usando GPT-4.
   */
  async generateSCAD(analysis) {
    const validated = this.validateAnalysis(analysis);
    const prompt = getSCADGenerationPrompt(validated, validated.notas || '');

    const payload = {
      model: this.codeModel,
      messages: [
        {
          role: 'system',
          content: 'Eres un experto en OpenSCAD para impresión 3D. Genera código limpio y funcional.',
        },
        { role: 'user', content: prompt },
      ],
      max_tokens: 4096,
      temperature: 0.3,
    };

    const data = await this._request(payload);
    const content = data.choices?.[0]?.message?.content || '';

    const scadCode = this.extractSCADFromResponse(content);
    if (!scadCode) {
      if (content.includes('module') || content.includes('include')) {
        return content.trim();
      }
      throw new Error('OpenAI no generó código OpenSCAD válido');
    }

    return scadCode;
  }

  async _request(payload) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(OPENAI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorBody = await response.text().catch(() => 'Sin detalle');
        if (response.status === 429) throw new Error('OpenAI: Rate limit alcanzado.');
        if (response.status === 401) throw new Error('OpenAI: API key inválida.');
        throw new Error(`OpenAI HTTP ${response.status}: ${errorBody}`);
      }

      return await response.json();
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new Error(`OpenAI: Timeout después de ${this.timeout / 1000}s`);
      }
      throw err;
    }
  }

  _detectMimeType(buffer) {
    if (buffer[0] === 0xFF && buffer[1] === 0xD8) return 'image/jpeg';
    if (buffer[0] === 0x89 && buffer[1] === 0x50) return 'image/png';
    if (buffer[0] === 0x52 && buffer[1] === 0x49) return 'image/webp';
    return 'image/jpeg';
  }
}

module.exports = OpenAIStrategy;
