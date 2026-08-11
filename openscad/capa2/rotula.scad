// ============================================================
// CAPA 2 - Rótula / Ball Joint (sistema modular Gripper)
// ============================================================
// Articulación esférica (ball joint) que permite orientar en
// cualquier dirección. Corta y compacta (30mm total).
// - Extremo superior: dovetail hembra
// - Extremo inferior: dovetail macho
// - Esfera de 20mm en socket con tornillo de presión M4
//   para fijar la posición deseada.
// Se imprime en 2 partes: base con socket y tapa con esfera.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
esfera_diam       = 20;   // Diámetro de la esfera (mm)
socket_pared      = 3;    // Espesor de pared del socket (mm)
socket_apertura   = 14;   // Diámetro de la apertura del socket (mm)
tornillo_diam     = 4.0;  // Diámetro tornillo M4 de presión
tornillo_holgura  = 0.3;  // Holgura del tornillo
alto_total        = 30;   // Alto total aproximado (mm)
base_alto         = 8;    // Alto de la base debajo del socket (mm)
tapa_alto         = 8;    // Alto de la tapa encima de la esfera (mm)
tolerancia_esfera = 0.4;  // Tolerancia entre esfera y socket (mm)
seccion_ancho     = 25;   // Ancho de las secciones planas (mm)

module rotula(diam_esfera = 20, alto = 30) {
    // --- Parte inferior: socket (base) ---
    socket_rotula(diam_esfera);
    
    // --- Parte superior: esfera + tapa ---
    translate([0, 0, base_alto + diam_esfera/2])
        esfera_con_tapa(diam_esfera);
}

module socket_rotula(diam) {
    socket_diam = diam + 2*socket_pared + tolerancia_esfera;
    socket_alto = diam * 0.65; // El socket cubre ~65% de la esfera
    
    difference() {
        union() {
            // Base cuadrada
            translate([-seccion_ancho/2, -seccion_ancho/2, 0])
                cube([seccion_ancho, seccion_ancho, base_alto]);
            
            // Cuerpo del socket (esférico exterior)
            translate([0, 0, base_alto])
                cylinder(d = socket_diam, h = socket_alto);
        }
        
        // Cavidad esférica interior
        translate([0, 0, base_alto + diam/2 + tolerancia_esfera/2])
            sphere(d = diam + tolerancia_esfera);
        
        // Apertura superior del socket
        translate([0, 0, base_alto + socket_alto - 2])
            cylinder(d = socket_apertura, h = 5);
        
        // Agujero para tornillo de presión M4 (lateral)
        translate([socket_diam/2 + 1, 0, base_alto + socket_alto/2])
            rotate([0, -90, 0])
                cylinder(d = tornillo_diam + tornillo_holgura*2, h = socket_diam/2 + 2);
        
        // Ranura de compresión (permite apretar)
        translate([-1, -socket_diam/2 - 1, base_alto + socket_alto * 0.3])
            cube([2, socket_diam + 2, socket_alto]);
    }
    
    // Dovetail macho en extremo inferior
    translate([0, 0, 0])
        rotate([180, 0, 0])
            dovetail_male();
}

module esfera_con_tapa(diam) {
    // Esfera
    sphere(d = diam);
    
    // Vástago hacia arriba
    translate([0, 0, diam/2 - 2])
        cylinder(d = socket_apertura - 1, h = tapa_alto);
    
    // Tapa con dovetail hembra
    translate([0, 0, diam/2 - 2 + tapa_alto]) {
        translate([-seccion_ancho/2, -seccion_ancho/2, 0])
            cube([seccion_ancho, seccion_ancho, 4]);
        
        translate([0, 0, 4])
            dovetail_female();
    }
}

// Renderizar por defecto
rotula(diam_esfera = esfera_diam, alto = alto_total);
