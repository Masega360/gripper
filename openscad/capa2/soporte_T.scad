// ============================================================
// CAPA 2 - Soporte en T (sistema modular Gripper)
// ============================================================
// Forma de T: un brazo horizontal con dovetail hembra en ambas
// puntas, y un brazo vertical con dovetail macho abajo.
// Permite montar 2 dispositivos de capa 1 en un solo punto
// de capa 3.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
brazo_horizontal  = 120;  // Largo total del brazo horizontal (mm)
brazo_vertical    = 60;   // Largo del brazo vertical/tallo (mm)
seccion_ancho     = 25;   // Ancho de la sección (mm)
seccion_espesor   = 15;   // Espesor de la sección (mm)

module soporte_T(h_largo = 120, v_largo = 60, ancho = 25, espesor = 15) {
    // --- Brazo vertical (tallo de la T) ---
    translate([-espesor/2, -ancho/2, 0])
        cube([espesor, ancho, v_largo]);
    
    // --- Brazo horizontal (barra de la T) ---
    // Centrado en X sobre el tallo vertical, orientado en dirección X
    translate([-h_largo/2, -ancho/2, v_largo])
        cube([h_largo, ancho, espesor]);
    
    // --- Refuerzos/filetes en la unión T ---
    // Filete izquierdo
    translate([0, -ancho/2, v_largo])
        linear_extrude(height = ancho)
            polygon(points = [
                [-espesor/2, 0],
                [-espesor/2, -15],
                [-espesor/2 - 10, 0]
            ]);
    
    // Filete derecho
    translate([0, -ancho/2, v_largo])
        linear_extrude(height = ancho)
            polygon(points = [
                [espesor/2, 0],
                [espesor/2, -15],
                [espesor/2 + 10, 0]
            ]);
    
    // --- Dovetail hembra en punta izquierda del horizontal ---
    // dovetail_female() genera bloque en Z con canal en Y.
    // Necesitamos rotarla para que apunte en dirección -X.
    translate([-h_largo/2, 0, v_largo + espesor/2])
        rotate([0, -90, 0])
            dovetail_female();
    
    // --- Dovetail hembra en punta derecha del horizontal ---
    // Apunta en dirección +X
    translate([h_largo/2, 0, v_largo + espesor/2])
        rotate([0, 90, 0])
            dovetail_female();
    
    // --- Dovetail macho en extremo inferior del vertical ---
    translate([0, 0, 0])
        rotate([180, 0, 0])
            dovetail_male();
}

// Renderizar por defecto
soporte_T(h_largo = brazo_horizontal, v_largo = brazo_vertical, ancho = seccion_ancho, espesor = seccion_espesor);
