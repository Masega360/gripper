// ============================================================
// CAPA 3 - Montaje Pared (Sistema Modular de Soporte)
// ============================================================
// Placa para atornillar a pared con 4 agujeros para tarugos
// de 6mm. Dovetail hembra al frente (perpendicular a la pared).
// La placa queda flush contra la pared y el dovetail sale
// hacia adelante, permitiendo montar el sistema en paredes.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
placa_ancho = 80;           // Ancho total de la placa (mm)
placa_alto = 60;            // Alto total de la placa (mm)
placa_espesor = 8;          // Espesor de la placa (mm)
tarugo_diametro = 6;        // Diámetro agujeros para tarugos
tarugo_separacion_x = 60;   // Separación horizontal entre tarugos (mm)
tarugo_separacion_y = 40;   // Separación vertical entre tarugos (mm)
avellanado_d = 12;          // Diámetro del avellanado
avellanado_prof = 3;        // Profundidad del avellanado
radio_esquina = 4;          // Radio de redondeo de esquinas

module pared() {
    difference() {
        // Placa principal
        _placa();
        // 4 agujeros para tarugos con avellanado
        _agujeros_tarugos();
    }
    // Dovetail hembra al frente (perpendicular a la pared)
    _dovetail_frente();
}

module _placa() {
    hull() {
        for (x = [radio_esquina, placa_ancho - radio_esquina])
            for (y = [radio_esquina, placa_alto - radio_esquina])
                translate([x, y, 0])
                    cylinder(r = radio_esquina, h = placa_espesor);
    }
}

module _agujeros_tarugos() {
    cx = placa_ancho / 2;
    cy = placa_alto / 2;
    posiciones = [
        [cx - tarugo_separacion_x/2, cy - tarugo_separacion_y/2],
        [cx + tarugo_separacion_x/2, cy - tarugo_separacion_y/2],
        [cx - tarugo_separacion_x/2, cy + tarugo_separacion_y/2],
        [cx + tarugo_separacion_x/2, cy + tarugo_separacion_y/2]
    ];
    for (pos = posiciones) {
        // Agujero pasante
        translate([pos[0], pos[1], -0.1])
            cylinder(d = tarugo_diametro, h = placa_espesor + 0.2);
        // Avellanado en el frente (para que la cabeza del tornillo no sobresalga)
        translate([pos[0], pos[1], placa_espesor - avellanado_prof])
            cylinder(d = avellanado_d, h = avellanado_prof + 0.1);
    }
}

module _dovetail_frente() {
    // El dovetail sale perpendicular a la pared (eje Z de la placa)
    // La pared está en Z=0, el frente es Z=placa_espesor
    // Rotamos el dovetail para que apunte hacia afuera
    translate([placa_ancho/2, placa_alto/2, placa_espesor])
        rotate([0, 0, 0])
            dovetail_female();
}

// Renderizado por defecto
pared();

// Pared fantasma para referencia visual
%translate([-10, -10, -5])
    cube([placa_ancho + 20, placa_alto + 20, 5]);
