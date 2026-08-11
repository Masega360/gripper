/**
 * Servicio de layout de cama de impresion 3D
 * Distribuye piezas en una cama de tamano configurable (default 220x220mm)
 */

const SPACING = 5; // mm entre piezas
const DEFAULT_PIECE_SIZE = 40; // tamano estimado por defecto

/**
 * Genera el layout (posiciones) de las piezas en la cama
 * @param {Array} piezas - Array de {id, params}
 * @param {Array} camaSize - [ancho, alto] en mm
 * @returns {Array} - Array de {id, params, x, y}
 */
function generateLayout(piezas, camaSize) {
  const [camaW, camaH] = camaSize;
  const layout = [];

  let currentX = SPACING;
  let currentY = SPACING;
  let rowHeight = 0;

  for (const pieza of piezas) {
    const pieceW = (pieza.params && pieza.params.width) || DEFAULT_PIECE_SIZE;
    const pieceH = (pieza.params && pieza.params.height) || DEFAULT_PIECE_SIZE;

    // Si no cabe en la fila actual, saltar a la siguiente
    if (currentX + pieceW + SPACING > camaW) {
      currentX = SPACING;
      currentY += rowHeight + SPACING;
      rowHeight = 0;
    }

    // Si no cabe en la cama, error
    if (currentY + pieceH + SPACING > camaH) {
      throw new Error(
        `No caben todas las piezas en la cama de ${camaW}x${camaH}mm. Pieza "${pieza.id}" no entra.`
      );
    }

    layout.push({
      id: pieza.id,
      params: pieza.params || {},
      x: currentX,
      y: currentY,
    });

    currentX += pieceW + SPACING;
    rowHeight = Math.max(rowHeight, pieceH);
  }

  return layout;
}

/**
 * Genera el codigo .scad para la cama con todas las piezas posicionadas
 * @param {Array} layout - Resultado de generateLayout
 * @param {Array} camaSize - [ancho, alto] en mm
 * @returns {string} - Codigo OpenSCAD
 */
function generateScad(layout, camaSize) {
  const [camaW, camaH] = camaSize;

  const lines = [
    '// Cama de impresion generada automaticamente',
    `// Tamano de cama: ${camaW}x${camaH}mm`,
    `// Piezas: ${layout.length}`,
    '',
    'include <../common/dovetail.scad>;',
    '',
  ];

  for (const item of layout) {
    lines.push(`// Pieza: ${item.id} en posicion (${item.x}, ${item.y})`);
    lines.push(`translate([${item.x}, ${item.y}, 0]) {`);
    lines.push(`  use <../piezas/${item.id}.scad>;`);
    lines.push(`  ${item.id}();`);
    lines.push('}');
    lines.push('');
  }

  return lines.join('\n');
}

module.exports = { generateLayout, generateScad };
