// ============================================================
// CAMA DE IMPRESIÓN - Layout para Ender 3 (220x220mm)
// ============================================================
// Dispone las piezas seleccionadas en la cama de impresión
// con 5mm de separación entre ellas.
// ============================================================

use <lib/interfaz_dovetail.scad>
use <capa1/morsa_pcb.scad>
use <capa2/soporte_90.scad>
use <capa3/clamp_mesa.scad>

// === PARÁMETROS DE CONFIGURACIÓN ===

/* [Cama de Impresión] */
cama_x = 220;  // Ancho de la cama (mm)
cama_y = 220;  // Profundidad de la cama (mm)
gap = 5;       // Separación entre piezas (mm)

/* [Piezas a Imprimir] */
imprimir_morsa = true;
imprimir_soporte = true;
imprimir_clamp = true;
imprimir_knob = true;

/* [Parámetros de Piezas] */
morsa_apertura = 60; // [20:5:100]
espesor_mesa = 25;   // [18:1:35]

// === LAYOUT ===
$fn = 60;

module cama_impresion() {
    // Contorno de la cama (referencia visual)
    %translate([0, 0, -0.5])
        cube([cama_x, cama_y, 0.5]);

    // --- Morsa PCB (orientada plana para impresión) ---
    // Riel: 120x16x6mm, mordazas: ~12x16x23mm
    if (imprimir_morsa) {
        // Riel base - apoyado sobre su cara plana
        translate([gap + 60, gap + 10, 6])
            rotate([0, 0, 0])
                riel_base();
        
        // Mordaza izquierda
        translate([gap + 15, gap + 50, 0])
            mordaza_con_tuerca();
        
        // Mordaza derecha
        translate([gap + 45, gap + 50, 0])
            mordaza_pasante();
    }

    // --- Soporte 90° (acostado para impresión sin soportes) ---
    // Dimensiones: ~75x25x80mm (acostado: 80x25x75)
    if (imprimir_soporte) {
        translate([gap + 10, gap + 90, 0])
            rotate([0, 0, 0])
                soporte_90();
    }

    // --- Clamp de mesa ---
    // Dimensiones: ~40x50x46mm
    if (imprimir_clamp) {
        translate([gap + 130, gap + 10, 0])
            clamp_mesa(espesor_mesa = espesor_mesa);
    }

    // --- Knob M4 (para la morsa) ---
    if (imprimir_knob) {
        translate([gap + 150, gap + 90, 0])
            knob_m4();
    }
}

// Renderizar layout
cama_impresion();

// === INFO ===
// Dimensiones aproximadas de cada pieza:
// - Riel morsa: 120 x 16 x 6 mm
// - Mordaza (x2): 12 x 16 x 23 mm
// - Soporte 90: 75 x 25 x 80 mm
// - Clamp mesa: 40 x 50 x 46 mm
// - Knob M4: 18 x 18 x 10 mm
//
// Total estimado en cama: ~180 x 170 mm (cabe en 220x220)
