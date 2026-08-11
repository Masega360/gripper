'use strict';

const OllamaStrategy = require('./ollama');
const OpenAIStrategy = require('./openai');
const ClaudeStrategy = require('./claude');

/**
 * Providers disponibles con sus constructores.
 */
const PROVIDERS = {
  ollama: OllamaStrategy,
  openai: OpenAIStrategy,
  claude: ClaudeStrategy,
};

/**
 * Lista de providers disponibles.
 */
const AVAILABLE_PROVIDERS = Object.keys(PROVIDERS);

/**
 * Instancia singleton cacheada de la strategy actual.
 * @type {import('./strategy')|null}
 */
let _cachedStrategy = null;
let _cachedProvider = null;

/**
 * Factory: lee IA_PROVIDER del env y devuelve la strategy correcta.
 * Si no hay provider configurado, devuelve Ollama por default.
 * 
 * @param {object} [config] - Configuración opcional para sobreescribir env
 * @param {string} [config.provider] - Forzar provider específico
 * @returns {import('./strategy')}
 */
function getIAStrategy(config = {}) {
  const provider = (config.provider || process.env.IA_PROVIDER || 'ollama').toLowerCase().trim();

  // Retornar cache si el provider no cambió
  if (_cachedStrategy && _cachedProvider === provider) {
    return _cachedStrategy;
  }

  if (!PROVIDERS[provider]) {
    const available = AVAILABLE_PROVIDERS.join(', ');
    throw new Error(
      `Provider de IA "${provider}" no soportado. Disponibles: ${available}`
    );
  }

  const StrategyClass = PROVIDERS[provider];

  try {
    _cachedStrategy = new StrategyClass(config);
    _cachedProvider = provider;
    console.log(`[IA] Provider inicializado: ${_cachedStrategy.getName()}`);
    return _cachedStrategy;
  } catch (err) {
    throw new Error(`Error inicializando provider "${provider}": ${err.message}`);
  }
}

/**
 * Limpia el cache de la strategy (útil para testing o cambio de provider en runtime).
 */
function resetStrategy() {
  _cachedStrategy = null;
  _cachedProvider = null;
}

module.exports = {
  getIAStrategy,
  resetStrategy,
  AVAILABLE_PROVIDERS,
  PROVIDERS,
};
