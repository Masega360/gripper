// ============================================================
// CAPA 3 - Pinza de Mesa (Sistema Modular de Soporte)
// ============================================================
// Pinza tipo resorte (como pinza de ropa gigante) con mordazas
// de 30mm que agarra bordes de 5 a 20mm de espesor.
// Dovetail hembra arriba en una de las mordazas.
// Para bordes finos, estantes, muebles delgados.
// Se imprime en una pieza; la flexibilidad viene del diseño.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
mordaza_largo = 30;         // Largo de las mordazas (mm)
mordaza_ancho = 30;         // Ancho de las mordazas (mm)
mordaza_espesor = 5;        // Espesor de cada mordaza (mm)
apertura_max = 20;          // Apertura máxima entre mordazas (mm)
apertura_min = 5;           // Apertura mínima (material del borde)
mango_largo = 40;           // Largo de los mangos (donde se aprieta)
mango_ancho = 30;           // Ancho de los mangos
mango_espesor = 5;          // Espesor de los mangos
pivote_diametro = 5;        // Diámetro del pivote
bisagra_gap = 1;            // Gap en la bisagra viva (living hinge)
resorte_espesor = 2;        // Espesor de la sección flexible (resorte)
resorte_largo = 15;         // Largo de la sección de resorte
pad_goma_d = 12;            // Diámetro del pad antideslizante
pad_goma_h = 1.5;           // Altura del pad

module pinza_mesa() {
    // Mordaza superior (con dovetail)
    _mordaza_superior();
    // Mordaza inferior
    _mordaza_inferior();
    // Sección de resorte/bisagra
    _bisagra_resorte();
    // Dovetail arriba
    _dovetail_arriba();
    // Pads de agarre
    _pads_agarre();
}

module _mordaza_superior() {
    // Mordaza superior - la que lleva el dovetail
    translate([0, 0, apertura_max/2 + bisagra_gap/2]) {
        // Parte de agarre (mordaza)
        cube([mordaza_largo, mordaza_ancho, mordaza_espesor]);
        // Mango (para apretar)
        translate([-mango_largo, 0, 0])
            cube([mango_largo, mango_ancho, mango_espesor]);
    }
}

module _mordaza_inferior() {
    // Mordaza inferior - fija contra el borde
    translate([0, 0, -apertura_max/2 - bisagra_gap/2 - mordaza_espesor]) {
        // Parte de agarre (mordaza)
        cube([mordaza_largo, mordaza_ancho, mordaza_espesor]);
        // Mango (para apretar)
        translate([-mango_largo, 0, 0])
            cube([mango_largo, mango_ancho, mango_espesor]);
    }
}

module _bisagra_resorte() {
    // Sección flexible que une ambas mordazas (living hinge / resorte impreso)
    // Se ubica en la parte trasera (donde están los mangos)
    // Dos brazos curvos que generan la fuerza de cierre
    for (lado = [1, -1]) {
        translate([-mango_largo + 5, mordaza_ancho/2 - resorte_espesor/2, 0]) {
            // Brazo curvo desde el pivote hacia cada mordaza
            translate([0, 0, lado * bisagra_gap/2])
            linear_extrude(height = lado * (apertura_max/2))
                square([resorte_largo, resorte_espesor]);
        }
    }
}

module _pads_agarre() {
    // Pads texturizados en las mordazas para mejor agarre
    // Pad superior (interior)
    color("DarkSlateGray")
    translate([mordaza_largo/2, mordaza_ancho/2, apertura_max/2 + bisagra_gap/2 - pad_goma_h])
        cylinder(d = pad_goma_d, h = pad_goma_h);
    // Pad inferior (interior)
    color("DarkSlateGray")
    translate([mordaza_largo/2, mordaza_ancho/2, -apertura_max/2 - bisagra_gap/2])
        cylinder(d = pad_goma_d, h = pad_goma_h);
}

module _dovetail_arriba() {
    // Dovetail en la parte superior de la mordaza de arriba
    translate([mordaza_largo/2, mordaza_ancho/2, apertura_max/2 + bisagra_gap/2 + mordaza_espesor])
        dovetail_female();
}

// Renderizado por defecto
pinza_mesa();

// Borde/estante fantasma para referencia
%translate([0, -5, -apertura_max/2 - bisagra_gap/2])
    cube([mordaza_largo + 10, mordaza_ancho + 10, 10]);
