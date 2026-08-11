// ============================================================
// CAPA 3 - Clamp para Caño/Tubo (Sistema Modular de Soporte)
// ============================================================
// Abrazadera que cierra alrededor de un caño/tubo de diámetro
// parametrizable (default 25mm, rango 15-50mm).
// Dos mitades unidas con tornillo M4. Dovetail hembra arriba.
// Para barras de cortina, caños de agua, tubos estructurales,
// barras de closet, etc.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
diametro_caño = 25;         // Diámetro del caño/tubo (mm) [rango: 15-50]
pared_abrazadera = 5;       // Espesor de la pared de la abrazadera (mm)
largo_abrazadera = 30;      // Largo axial de la abrazadera (mm)
oreja_ancho = 12;           // Ancho de las orejas de tornillo (mm)
oreja_espesor = 5;          // Espesor de las orejas (mm)
tornillo_d = 4.2;           // Diámetro agujero para tornillo M4
tuerca_af = 7.0;            // Tuerca M4 across-flats
tuerca_h = 3.2;             // Altura tuerca M4
gap_corte = 1.0;            // Gap del corte entre las dos mitades (mm)
tolerancia_caño = 0.4;      // Tolerancia interior para el caño

module clamp_caño() {
    assert(diametro_caño >= 15 && diametro_caño <= 50,
        "El diámetro del caño debe estar entre 15mm y 50mm");
    
    radio_int = (diametro_caño + tolerancia_caño * 2) / 2;
    radio_ext = radio_int + pared_abrazadera;
    
    difference() {
        union() {
            // Mitad superior del clamp
            _mitad_superior(radio_int, radio_ext);
            // Mitad inferior del clamp
            _mitad_inferior(radio_int, radio_ext);
            // Orejas para tornillos
            _orejas(radio_ext);
        }
        // Agujeros para tornillos M4
        _agujeros_tornillos(radio_ext);
        // Cavidades para tuercas M4
        _cavidades_tuercas(radio_ext);
        // Gap de corte (separación entre mitades)
        _corte_separacion(radio_ext);
        // Agujero central (el caño pasa por acá)
        _agujero_caño(radio_int);
    }
    // Dovetail hembra arriba
    _dovetail_arriba(radio_ext);
}

module _mitad_superior(ri, re) {
    // Semicírculo superior
    difference() {
        translate([0, 0, 0])
            rotate([0, 90, 0])
                rotate_extrude(angle = 180)
                    translate([0, 0, 0])
                        square([re, largo_abrazadera]);
        // Quitar interior
        translate([0, 0, 0])
            rotate([0, 90, 0])
                rotate_extrude(angle = 180)
                    translate([0, 0, 0])
                        square([ri, largo_abrazadera + 0.2]);
    }
}

module _mitad_inferior(ri, re) {
    // Semicírculo inferior  
    difference() {
        rotate([0, 90, 0])
            rotate_extrude(angle = -180)
                square([re, largo_abrazadera]);
        rotate([0, 90, 0])
            rotate_extrude(angle = -180)
                square([ri, largo_abrazadera + 0.2]);
    }
}

// Implementación alternativa más simple y robusta
module clamp_caño_v2() {
    assert(diametro_caño >= 15 && diametro_caño <= 50,
        "El diámetro del caño debe estar entre 15mm y 50mm");
    
    radio_int = (diametro_caño + tolerancia_caño * 2) / 2;
    radio_ext = radio_int + pared_abrazadera;
    
    difference() {
        union() {
            // Anillo completo
            translate([0, 0, 0])
            linear_extrude(height = largo_abrazadera)
                difference() {
                    circle(r = radio_ext);
                    circle(r = radio_int);
                }
            // Orejas para tornillos (a ambos lados)
            for (lado = [-1, 1]) {
                translate([lado * (radio_ext + oreja_ancho/2 - 1), 0, 0])
                    translate([-oreja_ancho/2, -oreja_espesor/2, 0])
                        cube([oreja_ancho, oreja_espesor, largo_abrazadera]);
            }
            // Plataforma superior para dovetail
            translate([-radio_ext, -largo_abrazadera/6, largo_abrazadera])
                cube([radio_ext * 2, largo_abrazadera/3, pared_abrazadera]);
        }
        // Agujero interior (caño)
        translate([0, 0, -0.1])
            cylinder(r = radio_int, h = largo_abrazadera + pared_abrazadera + 0.2);
        // Corte de separación (las dos mitades)
        translate([-(radio_ext + oreja_ancho + 1), -gap_corte/2, -0.1])
            cube([2 * (radio_ext + oreja_ancho + 1), gap_corte, largo_abrazadera + 0.2]);
        // Agujeros para tornillos M4 (en las orejas)
        for (lado = [-1, 1]) {
            translate([lado * (radio_ext + oreja_ancho/2 - 1), 0, largo_abrazadera/2])
                rotate([90, 0, 0])
                    cylinder(d = tornillo_d, h = oreja_espesor + 2, center = true);
        }
        // Cavidades hexagonales para tuercas
        for (lado = [-1, 1]) {
            translate([lado * (radio_ext + oreja_ancho/2 - 1), oreja_espesor/2 - tuerca_h, largo_abrazadera/2])
                rotate([90, 0, 0])
                    cylinder(d = tuerca_af / cos(30), h = tuerca_h + 0.1, $fn = 6);
        }
    }
    // Dovetail hembra arriba
    translate([0, 0, largo_abrazadera + pared_abrazadera])
        dovetail_female();
}

// Módulos placeholder para la versión original
module _orejas(re) {}
module _agujeros_tornillos(re) {}
module _cavidades_tuercas(re) {}
module _corte_separacion(re) {}
module _agujero_caño(ri) {}
module _dovetail_arriba(re) {}

// Renderizado por defecto (usar versión v2 que es más robusta)
clamp_caño_v2();

// Caño fantasma para referencia visual
%translate([0, 0, -10])
    cylinder(d = diametro_caño, h = largo_abrazadera + 30);
