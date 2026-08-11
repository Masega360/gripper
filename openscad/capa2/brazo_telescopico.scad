// ============================================================
// CAPA 2 - Brazo Telescópico (sistema modular Gripper)
// ============================================================
// Dos tubos encajados (exterior/interior) con collar de fijación.
// Permite ajustar la longitud entre un mínimo y un máximo.
// - Extremo superior: dovetail hembra
// - Extremo inferior: dovetail macho
// El collar se aprieta con tornillo M4 para fijar la posición.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
tubo_ext_diam     = 25;   // Diámetro exterior del tubo externo (mm)
tubo_int_diam     = 20;   // Diámetro del tubo interno (mm)
pared_tubo        = 2.5;  // Espesor de pared de los tubos (mm)
largo_min         = 80;   // Largo mínimo ensamblado (mm)
largo_max         = 150;  // Largo máximo extendido (mm)
largo_demo        = 110;  // Largo de demostración (mm)
collar_alto       = 15;   // Altura del collar de fijación (mm)
collar_diam       = 32;   // Diámetro del collar (mm)
ranura_ancho      = 2;    // Ancho de la ranura del collar (mm)
tornillo_diam     = 4.0;  // Diámetro tornillo M4
tornillo_holgura  = 0.3;  // Holgura del tornillo
solape_min        = 25;   // Solapamiento mínimo entre tubos (mm)

module brazo_telescopico(largo = 110, ext_diam = 25, int_diam = 20) {
    tubo_ext_largo = largo_min - solape_min + solape_min; // Largo fijo del tubo exterior
    tubo_int_largo = largo - tubo_ext_largo + solape_min; // Largo visible del tubo interior
    
    // --- Tubo exterior (parte inferior) ---
    tubo_exterior(ext_diam, tubo_ext_largo);
    
    // --- Tubo interior (parte superior, deslizable) ---
    translate([0, 0, tubo_ext_largo - solape_min])
        tubo_interior(int_diam, tubo_int_largo + solape_min);
}

module tubo_exterior(diam_ext, largo) {
    diam_int = tubo_int_diam + 0.4; // Holgura para deslizar
    
    difference() {
        union() {
            // Tubo exterior principal
            cylinder(d = diam_ext, h = largo);
            
            // Collar de fijación en la parte superior
            translate([0, 0, largo - collar_alto])
                collar_fijacion();
            
            // Base cuadrada para transición al dovetail
            translate([-diam_ext/2, -diam_ext/2, 0])
                cube([diam_ext, diam_ext, 10]);
        }
        
        // Hueco interior para el tubo interno
        translate([0, 0, -0.1])
            cylinder(d = diam_int, h = largo + 0.2);
    }
    
    // Dovetail macho en extremo inferior
    translate([0, 0, 0])
        rotate([180, 0, 0])
            dovetail_male();
}

module tubo_interior(diam, largo) {
    difference() {
        // Tubo interior sólido
        cylinder(d = diam, h = largo);
        
        // Hueco interior (ahorra material)
        translate([0, 0, -0.1])
            cylinder(d = diam - 2*pared_tubo, h = largo + 0.2);
    }
    
    // Tapa superior para montar dovetail hembra
    translate([0, 0, largo]) {
        // Placa de transición
        translate([-tubo_ext_diam/2, -tubo_ext_diam/2, 0])
            cube([tubo_ext_diam, tubo_ext_diam, 4]);
        
        // Dovetail hembra arriba
        translate([0, 0, 4])
            dovetail_female();
    }
}

module collar_fijacion() {
    difference() {
        // Cuerpo del collar
        cylinder(d = collar_diam, h = collar_alto);
        
        // Hueco interior (mismo que tubo exterior)
        translate([0, 0, -0.1])
            cylinder(d = tubo_int_diam + 0.4, h = collar_alto + 0.2);
        
        // Ranura para compresión
        translate([-ranura_ancho/2, 0, -0.1])
            cube([ranura_ancho, collar_diam/2 + 1, collar_alto + 0.2]);
        
        // Agujero para tornillo M4 de apriete
        translate([collar_diam/2 + 1, 0, collar_alto/2])
            rotate([0, -90, 0])
                cylinder(d = tornillo_diam + tornillo_holgura*2, h = collar_diam + 2);
        
        // Hueco para tuerca M4 (un lado)
        translate([-collar_diam/2 - 0.1, -3.5, collar_alto/2 - 3.5])
            cube([5, 7, 7]);
    }
}

// Renderizar por defecto
brazo_telescopico(largo = largo_demo, ext_diam = tubo_ext_diam, int_diam = tubo_int_diam);
