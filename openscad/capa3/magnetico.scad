// ============================================================
// CAPA 3 - Base Magnética (Sistema Modular de Soporte)
// ============================================================
// Base con 4 cavidades circulares para imanes de neodimio
// de 10x3mm (comprados). Dovetail hembra arriba.
// Base de 50x50x10mm. Para agarrar a superficies metálicas
// (heladeras, estanterías metálicas, tableros magnéticos).
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
base_ancho = 50;            // Ancho de la base (mm)
base_largo = 50;            // Largo de la base (mm)
base_altura = 10;           // Altura total de la base (mm)
iman_diametro = 10;         // Diámetro del imán de neodimio (mm)
iman_altura = 3;            // Altura/espesor del imán (mm)
iman_tolerancia = 0.2;      // Holgura para insertar el imán
iman_offset = 14;           // Distancia del centro del imán al centro de la base
radio_esquina = 4;          // Radio de redondeo esquinas
pared_bajo_iman = 0.4;     // Capa fina debajo del imán (para retenerlo, se puede bridgear)

module magnetico() {
    difference() {
        // Cuerpo principal
        _cuerpo();
        // 4 cavidades para imanes
        _cavidades_imanes();
    }
    // Dovetail hembra arriba
    _dovetail_arriba();
}

module _cuerpo() {
    hull() {
        for (x = [radio_esquina, base_ancho - radio_esquina])
            for (y = [radio_esquina, base_largo - radio_esquina])
                translate([x, y, 0])
                    cylinder(r = radio_esquina, h = base_altura);
    }
}

module _cavidades_imanes() {
    cx = base_ancho / 2;
    cy = base_largo / 2;
    posiciones = [
        [cx - iman_offset, cy - iman_offset],
        [cx + iman_offset, cy - iman_offset],
        [cx - iman_offset, cy + iman_offset],
        [cx + iman_offset, cy + iman_offset]
    ];
    for (pos = posiciones) {
        // Cavidad cilíndrica para el imán (desde abajo)
        translate([pos[0], pos[1], pared_bajo_iman])
            cylinder(
                d = iman_diametro + iman_tolerancia * 2,
                h = iman_altura + 0.1
            );
    }
}

module _dovetail_arriba() {
    translate([base_ancho/2, base_largo/2, base_altura])
        dovetail_female();
}

// Renderizado por defecto
magnetico();

// Imanes fantasma para referencia visual
%for (pos = [[50/2 - 14, 50/2 - 14], [50/2 + 14, 50/2 - 14],
             [50/2 - 14, 50/2 + 14], [50/2 + 14, 50/2 + 14]]) {
    translate([pos[0], pos[1], 0.4])
        cylinder(d = 10, h = 3);
}
