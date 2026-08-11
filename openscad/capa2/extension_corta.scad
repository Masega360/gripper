// ============================================================
// CAPA 2 - Extensión Corta / Spacer (sistema modular Gripper)
// ============================================================
// Adaptador/spacer minimalista: simplemente un dovetail macho
// en un extremo y un dovetail hembra en el otro.
// Largo total de 20mm. Para elevar, acoplar o hacer transición
// entre componentes.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
extension_alto    = 20;   // Alto total del spacer (mm)
seccion_ancho     = 25;   // Ancho de la sección (mm)
seccion_espesor   = 15;   // Espesor de la sección (mm)

module extension_corta(alto = 20, ancho = 25, espesor = 15) {
    // Cuerpo del spacer - bloque sólido
    translate([-espesor/2, -ancho/2, 0])
        cube([espesor, ancho, alto]);

    // Dovetail hembra en extremo superior
    translate([0, 0, alto])
        dovetail_female();

    // Dovetail macho en extremo inferior
    translate([0, 0, 0])
        rotate([180, 0, 0])
            dovetail_male();
}

// Renderizar por defecto
extension_corta(alto = extension_alto, ancho = seccion_ancho, espesor = seccion_espesor);
