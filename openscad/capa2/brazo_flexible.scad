// ============================================================
// CAPA 2 - Brazo Flexible (sistema modular Gripper)
// ============================================================
// Segmentos esféricos encadenados tipo lámpara de escritorio.
// Permite posicionar con cierta flexibilidad/fricción.
// - 8 esferas de 12mm conectadas con cuellos de 6mm
// - Largo total aproximado: 120mm
// - Extremo superior: dovetail hembra
// - Extremo inferior: dovetail macho
// Se imprime ensamblado (print-in-place) con tolerancia ajustada.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
num_esferas     = 8;     // Número de esferas
esfera_diam     = 12;    // Diámetro de cada esfera (mm)
cuello_diam     = 6;     // Diámetro del cuello entre esferas (mm)
cuello_largo    = 3;     // Largo del cuello entre esferas (mm)
paso            = 15;    // Distancia centro a centro entre esferas (mm)
base_alto       = 10;    // Altura de la base inferior (mm)
tapa_alto       = 10;    // Altura de la tapa superior (mm)
seccion_ancho   = 25;    // Ancho de las tapas (mm)

module brazo_flexible(esferas = 8, diam_esfera = 12, diam_cuello = 6) {
    largo_total = (esferas - 1) * paso;
    
    // --- Base inferior con dovetail macho ---
    base_flexible(diam_esfera);
    
    // --- Cadena de esferas ---
    translate([0, 0, base_alto])
        cadena_esferas(esferas, diam_esfera, diam_cuello);
    
    // --- Tapa superior con dovetail hembra ---
    translate([0, 0, base_alto + largo_total])
        tapa_flexible(diam_esfera);
}

module base_flexible(diam) {
    // Placa base
    translate([-seccion_ancho/2, -seccion_ancho/2, 0])
        cube([seccion_ancho, seccion_ancho, base_alto]);
    
    // Cuello de conexión a primera esfera
    translate([0, 0, base_alto - 0.1])
        cylinder(d = cuello_diam, h = cuello_largo);
    
    // Dovetail macho abajo
    translate([0, 0, 0])
        rotate([180, 0, 0])
            dovetail_male();
}

module tapa_flexible(diam) {
    // Cuello de conexión desde última esfera
    translate([0, 0, -cuello_largo + 0.1])
        cylinder(d = cuello_diam, h = cuello_largo);
    
    // Placa tapa
    translate([-seccion_ancho/2, -seccion_ancho/2, 0])
        cube([seccion_ancho, seccion_ancho, tapa_alto]);
    
    // Dovetail hembra arriba
    translate([0, 0, tapa_alto])
        dovetail_female();
}

module cadena_esferas(n, diam, cuello_d) {
    for (i = [0 : n-1]) {
        translate([0, 0, i * paso]) {
            // Esfera
            sphere(d = diam);
            
            // Cuello hacia la siguiente esfera (excepto la última)
            if (i < n-1) {
                translate([0, 0, diam/2 - 1])
                    cylinder(d = cuello_d, h = paso - diam + 2);
            }
        }
    }
}

// Renderizar por defecto
brazo_flexible(esferas = num_esferas, diam_esfera = esfera_diam, diam_cuello = cuello_diam);
