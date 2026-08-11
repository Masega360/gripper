/**
 * Servicio de layout de cama de impresión 3D
 * Packer inteligente: bin-packing con rotación, multi-cama, separación configurable
 */

const DEFAULT_PIECE_SIZE = 40; // tamaño estimado por defecto (mm)
const DEFAULT_SPACING = 5; // separación por defecto entre piezas (mm)

// Presets de tamaños de cama
const BED_PRESETS = {
  'Ender 3': { width: 220, depth: 220 },
  'Prusa MK3S': { width: 256, depth: 256 },
  'Bambu Lab P1P': { width: 256, depth: 256 },
  'Grande 350': { width: 350, depth: 350 },
};

/**
 * Obtiene el tamaño estimado de una pieza desde sus parámetros
 */
function getPieceSize(pieza) {
  const params = pieza.params || {};
  // Intentar deducir width/height de los parámetros comunes
  const width = params.width || params.riel_largo || params.apertura || params.brazo_horizontal_largo || params.garganta || DEFAULT_PIECE_SIZE;
  const height = params.height || params.depth || params.mordaza_alto || params.brazo_vertical_largo || params.espesor_mesa || DEFAULT_PIECE_SIZE;
  return { width: Math.max(width, 20), height: Math.max(height, 20) };
}

/**
 * Bin-packing inteligente: ordena por alto descendente, coloca en filas,
 * rota 90° si cabe mejor, calcula múltiples camas si es necesario.
 *
 * @param {Array} piezas - Array de {id, params, copies?}
 * @param {Array|Object} camaSize - [ancho, alto] o {width, depth}
 * @param {Object} options - {spacing, copies}
 * @returns {Object} - {layouts: [{items, bedIndex}], totalBeds, piecesPlaced, overflow}
 */
function generateLayout(piezas, camaSize, options = {}) {
  const spacing = options.spacing !== undefined ? options.spacing : DEFAULT_SPACING;
  const globalCopies = options.copies || 1;

  // Normalizar tamaño de cama
  let camaW, camaH;
  if (Array.isArray(camaSize)) {
    [camaW, camaH] = camaSize;
  } else if (camaSize && typeof camaSize === 'object') {
    camaW = camaSize.width || 220;
    camaH = camaSize.depth || camaSize.height || 220;
  } else {
    camaW = 220;
    camaH = 220;
  }

  // Expandir piezas con copias
  const expandedPieces = [];
  for (const pieza of piezas) {
    const copies = pieza.copies || globalCopies;
    for (let c = 0; c < copies; c++) {
      expandedPieces.push({ ...pieza, _copyIndex: c });
    }
  }

  // Calcular tamaños y ordenar por alto descendente (heurística FFDH)
  const piecesWithSize = expandedPieces.map(pieza => {
    const size = getPieceSize(pieza);
    return { ...pieza, _w: size.width, _h: size.height };
  });

  piecesWithSize.sort((a, b) => b._h - a._h);

  // Bin packing multi-cama
  const beds = [];
  let currentBed = { items: [], bedIndex: 0 };
  let currentX = spacing;
  let currentY = spacing;
  let rowHeight = 0;

  for (const pieza of piecesWithSize) {
    let pieceW = pieza._w;
    let pieceH = pieza._h;
    let rotated = false;

    // Verificar si la pieza cabe en la cama (al menos en alguna orientación)
    if (pieceW > camaW - 2 * spacing && pieceH > camaW - 2 * spacing) {
      // No cabe de ninguna forma, marcar como overflow
      continue;
    }

    // Intentar rotar 90° si cabe mejor en el espacio restante
    const remainingWidth = camaW - currentX - spacing;
    if (pieceW > remainingWidth && pieceH <= remainingWidth) {
      // Rotando cabe en la fila actual
      const temp = pieceW;
      pieceW = pieceH;
      pieceH = temp;
      rotated = true;
    } else if (pieceW > remainingWidth) {
      // No cabe en esta fila, saltar a la siguiente
      currentX = spacing;
      currentY += rowHeight + spacing;
      rowHeight = 0;

      // Reintentar rotación en nueva fila
      if (pieceW > camaW - 2 * spacing && pieceH <= camaW - 2 * spacing) {
        const temp = pieceW;
        pieceW = pieceH;
        pieceH = temp;
        rotated = true;
      }
    }

    // Si no cabe en la cama actual (verticalmente), crear nueva cama
    if (currentY + pieceH + spacing > camaH) {
      beds.push(currentBed);
      currentBed = { items: [], bedIndex: beds.length };
      currentX = spacing;
      currentY = spacing;
      rowHeight = 0;
    }

    // Colocar pieza
    currentBed.items.push({
      id: pieza.id,
      params: pieza.params || {},
      x: currentX,
      y: currentY,
      width: pieceW,
      height: pieceH,
      rotated: rotated,
      copyIndex: pieza._copyIndex || 0,
    });

    currentX += pieceW + spacing;
    rowHeight = Math.max(rowHeight, pieceH);
  }

  // Agregar la última cama si tiene items
  if (currentBed.items.length > 0) {
    beds.push(currentBed);
  }

  const totalPlaced = beds.reduce((sum, bed) => sum + bed.items.length, 0);
  const overflow = expandedPieces.length - totalPlaced;

  return {
    layouts: beds,
    totalBeds: beds.length,
    piecesPlaced: totalPlaced,
    totalPieces: expandedPieces.length,
    overflow: overflow > 0 ? overflow : 0,
    camaSize: { width: camaW, height: camaH },
    spacing,
  };
}

/**
 * Genera el código .scad para la cama con todas las piezas posicionadas
 * Si hay múltiples camas, genera el .scad para la primera (o una específica)
 * @param {Object|Array} layoutResult - Resultado de generateLayout (nuevo) o array legacy
 * @param {Array} camaSize - [ancho, alto] en mm
 * @param {number} bedIndex - Índice de cama a generar (default 0)
 * @returns {string} - Código OpenSCAD
 */
function generateScad(layoutResult, camaSize, bedIndex = 0) {
  // Compatibilidad con formato viejo (array directo)
  let layout;
  let camaW, camaH;

  if (Array.isArray(layoutResult)) {
    layout = layoutResult;
    [camaW, camaH] = Array.isArray(camaSize) ? camaSize : [camaSize?.width || 220, camaSize?.depth || 220];
  } else {
    // Nuevo formato con múltiples camas
    const bed = layoutResult.layouts[bedIndex];
    if (!bed) {
      throw new Error(`Cama ${bedIndex} no existe. Total camas: ${layoutResult.totalBeds}`);
    }
    layout = bed.items;
    camaW = layoutResult.camaSize.width;
    camaH = layoutResult.camaSize.height;
  }

  const lines = [
    '// Cama de impresión generada automáticamente',
    `// Tamaño de cama: ${camaW}x${camaH}mm`,
    `// Piezas: ${layout.length}`,
    `// Cama: ${bedIndex + 1}`,
    '',
    'include <../common/dovetail.scad>;',
    '',
  ];

  for (const item of layout) {
    const rotation = item.rotated ? 'rotate([0, 0, 90]) ' : '';
    lines.push(`// Pieza: ${item.id} en posición (${item.x}, ${item.y})${item.rotated ? ' [rotada 90°]' : ''}`);
    lines.push(`translate([${item.x}, ${item.y}, 0]) {`);
    lines.push(`  ${rotation}use <../piezas/${item.id}.scad>;`);
    lines.push(`  ${item.id}();`);
    lines.push('}');
    lines.push('');
  }

  return lines.join('\n');
}

/**
 * Obtiene los presets de tamaño de cama disponibles
 */
function getBedPresets() {
  return BED_PRESETS;
}

module.exports = { generateLayout, generateScad, getBedPresets, getPieceSize };
