// ============================================================
// CAPA 2 - Soporte en L de 90 grados (sistema modular)
// ============================================================
// Conecta la morsa PCB (capa 1) con el clamp de mesa (capa 3)
// - Extremo superior: dovetail hembra (recibe macho de capa 1)
// - Extremo inferior: dovetail macho (se inserta en hembra de capa 3)
// - Gusset triangular en la esquina interior para rigidez
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros del soporte ---
brazo_vertical_largo   = 80;
brazo_horizontal_largo = 60;
seccion_ancho          = 25;
seccion_espesor        = 15;
gusset_tamano          = 20;

module soporte_90() {
    // Brazo vertical
    translate([0, 0, 0])
        cube([seccion_espesor, seccion_ancho, brazo_vertical_largo]);

    // Brazo horizontal
    translate([-brazo_horizontal_largo, 0, 0])
        cube([brazo_horizontal_largo, seccion_ancho, seccion_espesor]);

    // Gusset (refuerzo triangular)
    translate([0, 0, seccion_espesor])
    rotate([90, 0, 0])
    translate([0, 0, -seccion_ancho])
        linear_extrude(height = seccion_ancho)
            polygon(points = [
                [0, 0],
                [-gusset_tamano, 0],
                [0, gusset_tamano]
            ]);

    // Dovetail hembra en extremo superior
    translate([seccion_espesor/2, seccion_ancho/2, brazo_vertical_largo])
        dovetail_female();

    // Dovetail macho en extremo inferior (dirección -X)
    translate([-brazo_horizontal_largo, seccion_ancho/2, seccion_espesor/2])
        rotate([0, -90, 0])
            dovetail_male();
}

// Renderizar el soporte
soporte_90();
