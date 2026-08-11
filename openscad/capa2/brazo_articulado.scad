// ============================================================
// CAPA 2 - Brazo Articulado (sistema modular Gripper)
// ============================================================
// Dos segmentos conectados por una articulación (bisagra) con
// tornillo M4. Permite ajustar ángulo de 0-180° y fijar.
// - Extremo superior (punta): dovetail hembra
// - Extremo inferior (base): dovetail macho
// Se imprime en 2 piezas que se unen con un tornillo M4.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
segmento_largo   = 60;   // Largo de cada segmento (mm)
seccion_ancho    = 25;   // Ancho de la sección (mm)
seccion_alto     = 15;   // Alto/espesor de la sección (mm)
bisagra_diam     = 14;   // Diámetro exterior de la bisagra (mm)
tornillo_diam    = 4.0;  // Diámetro tornillo M4 (mm)
tornillo_holgura = 0.3;  // Holgura para el tornillo (mm)
angulo_demo      = 90;   // Ángulo de demostración (grados)

module brazo_articulado(seg_largo = 60, ancho = 25, alto = 15, angulo = 90) {
    // --- Segmento inferior (base) con dovetail macho ---
    segmento_base(seg_largo, ancho, alto);
    
    // --- Segmento superior (punta) con dovetail hembra ---
    // Rotado en la articulación según el ángulo
    translate([0, 0, seg_largo])
        rotate([0, angulo - 180, 0])
            segmento_punta(seg_largo, ancho, alto);
}

module segmento_base(largo, ancho, alto) {
    difference() {
        union() {
            // Cuerpo del segmento
            translate([-alto/2, -ancho/2, 0])
                cube([alto, ancho, largo]);
            
            // Cilindro de bisagra (horquilla exterior)
            translate([0, 0, largo])
                rotate([90, 0, 0]) {
                    // Oreja izquierda
                    translate([0, 0, ancho/2 - 4])
                        cylinder(d = bisagra_diam, h = 4);
                    // Oreja derecha
                    translate([0, 0, -ancho/2])
                        cylinder(d = bisagra_diam, h = 4);
                }
        }
        
        // Agujero para tornillo M4 pasante
        translate([0, -ancho/2 - 1, largo])
            rotate([-90, 0, 0])
                cylinder(d = tornillo_diam + tornillo_holgura*2, h = ancho + 2);
    }
    
    // Dovetail macho en extremo inferior
    translate([0, 0, 0])
        rotate([180, 0, 0])
            dovetail_male();
}

module segmento_punta(largo, ancho, alto) {
    difference() {
        union() {
            // Cuerpo del segmento
            translate([-alto/2, -ancho/2, 0])
                cube([alto, ancho, largo]);
            
            // Cilindro de bisagra (lengüeta central)
            translate([0, 0, 0])
                rotate([90, 0, 0])
                    translate([0, 0, -ancho/2 + 4])
                        cylinder(d = bisagra_diam, h = ancho - 8);
        }
        
        // Agujero para tornillo M4 pasante
        translate([0, -ancho/2 - 1, 0])
            rotate([-90, 0, 0])
                cylinder(d = tornillo_diam + tornillo_holgura*2, h = ancho + 2);
        
        // Ranura para que la lengüeta entre en la horquilla
        translate([-bisagra_diam/2 - 1, -ancho/2 + 4 - 0.3, -bisagra_diam/2 - 1])
            cube([bisagra_diam + 2, 0.3, bisagra_diam + 2]);
        translate([-bisagra_diam/2 - 1, ancho/2 - 4, -bisagra_diam/2 - 1])
            cube([bisagra_diam + 2, 0.3, bisagra_diam + 2]);
    }
    
    // Dovetail hembra en extremo superior (punta)
    translate([0, 0, largo])
        dovetail_female();
}

// Renderizar por defecto
brazo_articulado(seg_largo = segmento_largo, ancho = seccion_ancho, alto = seccion_alto, angulo = angulo_demo);
