// ============================================================
// CAPA 3 - Ventosa (Sistema Modular de Soporte)
// ============================================================
// Base circular con cavidad para ventosa comercial de 50mm.
// Palanca de activación representada.
// Dovetail hembra arriba para recibir capa 2.
// Ideal para superficies lisas (vidrio, azulejos, metal pulido).
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
ventosa_diametro = 50;      // Diámetro de la ventosa comercial
ventosa_profundidad = 5;    // Profundidad de la cavidad para la ventosa
base_diametro = 65;         // Diámetro exterior de la base
base_altura = 12;           // Altura total de la base (sin dovetail)
labio_ventosa = 2;          // Labio que retiene la ventosa
palanca_largo = 35;         // Largo de la palanca de activación
palanca_ancho = 10;         // Ancho de la palanca
palanca_espesor = 4;        // Espesor de la palanca
pared_min = 4;              // Pared mínima alrededor de la ventosa

module ventosa() {
    difference() {
        union() {
            // Cuerpo principal cilíndrico
            _cuerpo_base();
            // Palanca de activación (representación)
            _palanca();
        }
        // Cavidad para la ventosa
        _cavidad_ventosa();
    }
    // Dovetail hembra centrado en la parte superior
    _dovetail_arriba();
}

module _cuerpo_base() {
    // Base cilíndrica con borde redondeado
    hull() {
        cylinder(d = base_diametro, h = base_altura - 2);
        translate([0, 0, base_altura - 2])
            cylinder(d = base_diametro - 2, h = 2);
    }
}

module _cavidad_ventosa() {
    // Cavidad principal para alojar la ventosa
    translate([0, 0, -0.1])
        cylinder(d = ventosa_diametro, h = ventosa_profundidad + 0.1);
    // Rebaje interior (la ventosa se inserta a presión)
    translate([0, 0, -0.1])
        cylinder(d = ventosa_diametro - labio_ventosa * 2, h = ventosa_profundidad + 3);
    // Agujero central de vacío
    translate([0, 0, -0.1])
        cylinder(d = 8, h = base_altura + 0.2);
}

module _palanca() {
    // Pivote de la palanca
    pivot_y = base_diametro / 2 - 5;
    translate([-palanca_ancho/2, pivot_y - 3, base_altura - palanca_espesor]) {
        // Soporte del pivote
        cube([palanca_ancho, 6, palanca_espesor]);
    }
    // Palanca (representación levantada)
    translate([0, pivot_y, base_altura]) {
        rotate([-30, 0, 0])
        translate([-palanca_ancho/2, 0, 0])
            cube([palanca_ancho, palanca_largo, palanca_espesor]);
    }
    // Cilindros de pivote
    for (lado = [-1, 1]) {
        translate([lado * (palanca_ancho/2 + 1), pivot_y, base_altura - palanca_espesor/2])
            rotate([0, 90, 0])
                cylinder(d = 3, h = 2, center = true);
    }
}

module _dovetail_arriba() {
    translate([0, 0, base_altura])
        dovetail_female();
}

// Renderizado por defecto
ventosa();
