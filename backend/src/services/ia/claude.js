'use strict';

const IAStrategy = require('./strategy');
const { getVisionPrompt, getSCADGenerationPrompt } = require('./prompts');

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const DEFAULT_TIMEOUT = 60000;

/**
 * ClaudeStrategy - Implementación usando Claude (Anthropic) con visión.
 */
class ClaudeStrategy extends IAStrategy {
  constructor(config = {}) {
    super(config);
    this.apiKey = config.apiKey || process.env.ANTHROPIC_API_KEY;
    this.model = config.model || process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';
    this.timeout = config.timeout || DEFAULT_TIMEOUT;

    if (!this.apiKey) {
      throw new Error('ANTHROPIC_API_KEY no configurada. Agregar al archivo .env');
    }
  }

  getName() {
    return 'claude';
  }

  /**
   * Analiza una imagen usando Claude con visión.
   */
  async analyzeImage(imageBuffer, description) {
    if (!Buffer.isBuffer(imageBuffer)) {
      throw new Error('imageBuffer debe ser un Buffer válido');
    }

    const imageBase64 = imageBuffer.toString('base64');
    const mimeType = this._detectMimeType(imageBuffer);
    const prompt = getVisionPrompt(description);

    const payload = {
      model: this.model,
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mimeType,
                data: imageBase64,
              },
            },
            { type: 'text', text: prompt },
          ],
        },
      ],
      system: 'Eres un ingeniero mecánico experto en grippers robóticos. Responde en JSON válido.',
      temperature: 0.2,
    };

    const data = await this._request(payload);
    const content = data.content?.[0]?.text || '';

    const parsed = this.parseJSONFromResponse(content);
    if (!parsed) {
      console.warn('[Claude] No se pudo parsear JSON del análisis.');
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
   * Genera código OpenSCAD usando Claude.
   */
  async generateSCAD(analysis) {
    const validated = this.validateAnalysis(analysis);
    const prompt = getSCADGenerationPrompt(validated, validated.notas || '');

    const payload = {
      model: this.model,
      max_tokens: 4096,
      messages: [
        { role: 'user', content: prompt },
      ],
      system: 'Eres un experto en OpenSCAD para impresión 3D. Genera código limpio y funcional.',
      temperature: 0.3,
    };

    const data = await this._request(payload);
    const content = data.content?.[0]?.text || '';

    const scadCode = this.extractSCADFromResponse(content);
    if (!scadCode) {
      if (content.includes('module') || content.includes('include')) {
        return content.trim();
      }
      throw new Error('Claude no generó código OpenSCAD válido');
    }

    return scadCode;
  }

  async _request(payload) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(ANTHROPIC_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorBody = await response.text().catch(() => 'Sin detalle');
        if (response.status === 429) throw new Error('Claude: Rate limit alcanzado.');
        if (response.status === 401) throw new Error('Claude: API key inválida.');
        throw new Error(`Claude HTTP ${response.status}: ${errorBody}`);
      }

      return await response.json();
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new Error(`Claude: Timeout después de ${this.timeout / 1000}s`);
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

module.exports = ClaudeStrategy;
