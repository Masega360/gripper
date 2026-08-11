// ============================================================
// CAPA 3 - Montaje Trípode (Sistema Modular de Soporte)
// ============================================================
// Adaptador compacto con rosca hembra 1/4"-20 (estándar
// fotográfico/trípode) en la parte inferior y dovetail hembra
// arriba. Permite montar el sistema modular en cualquier
// trípode, monopie o soporte fotográfico estándar.
// Dimensiones compactas: 40x40x15mm.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
base_ancho = 40;            // Ancho de la base (mm)
base_largo = 40;            // Largo de la base (mm)
base_altura = 15;           // Altura total (mm)
radio_esquina = 4;          // Radio de redondeo esquinas
// Rosca 1/4"-20 UNC (estándar trípode)
rosca_diametro = 6.35;      // 1/4" = 6.35mm (agujero para inserto roscado)
rosca_profundidad = 10;     // Profundidad del agujero roscado
// El inserto roscado de latón se presiona en caliente
inserto_diametro = 7.5;     // Diámetro exterior del inserto de latón
inserto_profundidad = 8;    // Profundidad del alojamiento del inserto
// Refuerzo anti-rotación
antirrotacion = true;       // Muescas para que el inserto no gire

module tripode_mount() {
    difference() {
        // Cuerpo sólido
        _cuerpo();
        // Agujero para inserto roscado 1/4"-20
        _agujero_rosca();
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

module _agujero_rosca() {
    cx = base_ancho / 2;
    cy = base_largo / 2;
    // Alojamiento para inserto de latón (más ancho)
    translate([cx, cy, -0.1])
        cylinder(d = inserto_diametro, h = inserto_profundidad + 0.1);
    // Agujero pasante para el tornillo del trípode (más angosto)
    translate([cx, cy, -0.1])
        cylinder(d = rosca_diametro, h = rosca_profundidad + 0.1);
    // Muescas anti-rotación (knurling del agujero)
    if (antirrotacion) {
        for (ang = [0:45:315]) {
            rotate([0, 0, ang])
            translate([cx + inserto_diametro/2 - 0.3, cy, -0.1])
                cylinder(d = 1.2, h = inserto_profundidad, $fn = 12);
        }
    }
}

module _dovetail_arriba() {
    translate([base_ancho/2, base_largo/2, base_altura])
        dovetail_female();
}

// Renderizado por defecto
tripode_mount();

// Referencia visual: tornillo de trípode
%translate([base_ancho/2, base_largo/2, -15])
    cylinder(d = 6.35, h = 15);
