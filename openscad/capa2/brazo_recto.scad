// ============================================================
// CAPA 2 - Brazo Recto (sistema modular Gripper)
// ============================================================
// Barra recta de largo parametrizable.
// - Extremo superior: dovetail hembra (recibe macho de capa 1)
// - Extremo inferior: dovetail macho (se inserta en hembra de capa 3)
// Pieza simple y versátil para conexiones directas.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
brazo_largo    = 100;  // Largo total del brazo (mm)
seccion_ancho  = 25;   // Ancho de la sección (mm)
seccion_alto   = 15;   // Alto/espesor de la sección (mm)

module brazo_recto(largo = 100, ancho = 25, alto = 15) {
    // Cuerpo principal - barra recta
    translate([-alto/2, -ancho/2, 0])
        cube([alto, ancho, largo]);

    // Dovetail hembra en extremo superior
    translate([0, 0, largo])
        dovetail_female();

    // Dovetail macho en extremo inferior
    translate([0, 0, 0])
        rotate([180, 0, 0])
            dovetail_male();
}

// Renderizar por defecto
brazo_recto(largo = brazo_largo, ancho = seccion_ancho, alto = seccion_alto);
