// ============================================================
// CAPA 3 - Montaje Techo (Sistema Modular de Soporte)
// ============================================================
// Placa para atornillar al techo con 4 agujeros para tarugos
// de 6mm. Dovetail hembra apunta hacia abajo para colgar
// elementos del techo. Placa 60x60x8mm.
// Ideal para colgar luces, soportes, organizadores, etc.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
placa_ancho = 60;           // Ancho de la placa (mm)
placa_largo = 60;           // Largo de la placa (mm)
placa_espesor = 8;          // Espesor de la placa (mm)
tarugo_diametro = 6;        // Diámetro agujeros para tarugos
tarugo_separacion_x = 44;   // Separación horizontal entre tarugos (mm)
tarugo_separacion_y = 44;   // Separación vertical entre tarugos (mm)
avellanado_d = 12;          // Diámetro del avellanado
avellanado_prof = 3;        // Profundidad del avellanado
radio_esquina = 4;          // Radio de redondeo esquinas

module techo() {
    difference() {
        // Placa principal
        _placa();
        // 4 agujeros para tarugos
        _agujeros_tarugos();
        // Cavidad para el dovetail (no interfiera con los tornillos)
    }
    // Dovetail hembra hacia abajo
    _dovetail_abajo();
}

module _placa() {
    hull() {
        for (x = [radio_esquina, placa_ancho - radio_esquina])
            for (y = [radio_esquina, placa_largo - radio_esquina])
                translate([x, y, 0])
                    cylinder(r = radio_esquina, h = placa_espesor);
    }
}

module _agujeros_tarugos() {
    cx = placa_ancho / 2;
    cy = placa_largo / 2;
    posiciones = [
        [cx - tarugo_separacion_x/2, cy - tarugo_separacion_y/2],
        [cx + tarugo_separacion_x/2, cy - tarugo_separacion_y/2],
        [cx - tarugo_separacion_x/2, cy + tarugo_separacion_y/2],
        [cx + tarugo_separacion_x/2, cy + tarugo_separacion_y/2]
    ];
    for (pos = posiciones) {
        // Agujero pasante para tarugo
        translate([pos[0], pos[1], -0.1])
            cylinder(d = tarugo_diametro, h = placa_espesor + 0.2);
        // Avellanado arriba (el lado que va contra el techo)
        translate([pos[0], pos[1], placa_espesor - avellanado_prof])
            cylinder(d = avellanado_d, h = avellanado_prof + 0.1);
    }
}

module _dovetail_abajo() {
    // El dovetail hembra apunta hacia abajo (invertido)
    // Rotamos 180° en X para que mire hacia abajo
    translate([placa_ancho/2, placa_largo/2, 0])
        rotate([180, 0, 0])
            dovetail_female();
}

// Renderizado por defecto
techo();

// Techo fantasma para referencia visual
%translate([-10, -10, placa_espesor])
    cube([placa_ancho + 20, placa_largo + 20, 5]);
