// ============================================================
// CAPA 2 - Brazo Offset (sistema modular Gripper)
// ============================================================
// Forma de Z/S que produce un offset lateral.
// Para cuando el punto de montaje no está alineado
// verticalmente con la base.
// - Extremo superior: dovetail hembra
// - Extremo inferior: dovetail macho
// - Offset lateral configurable (default 40mm)
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
offset_lateral  = 40;   // Desplazamiento lateral (mm)
brazo_vertical  = 30;   // Largo de los segmentos verticales (mm)
seccion_ancho   = 25;   // Ancho de la sección (mm)
seccion_espesor = 15;   // Espesor de la sección (mm)

module brazo_offset(offset = 40, v_largo = 30, ancho = 25, espesor = 15) {
    // --- Segmento inferior vertical ---
    translate([-espesor/2, -ancho/2, 0])
        cube([espesor, ancho, v_largo]);
    
    // --- Segmento diagonal (conexión entre niveles) ---
    // Calcula el ángulo del segmento inclinado
    diagonal_largo = sqrt(offset * offset + v_largo * v_largo);
    angulo_inclinacion = atan2(offset, v_largo);
    
    translate([0, 0, v_largo])
        rotate([0, angulo_inclinacion, 0])
            translate([-espesor/2, -ancho/2, 0])
                cube([espesor, ancho, diagonal_largo]);
    
    // --- Segmento superior vertical ---
    translate([offset, 0, v_largo * 2])
        translate([-espesor/2, -ancho/2, 0])
            cube([espesor, ancho, v_largo]);
    
    // --- Filetes de refuerzo en las uniones ---
    // Filete inferior (unión seg. vertical con diagonal)
    translate([0, -ancho/2, v_largo])
        linear_extrude(height = ancho)
            polygon(points = [
                [-espesor/2, 0],
                [espesor/2, 0],
                [espesor/2, -8],
                [-espesor/2, -8]
            ]);
    
    // --- Dovetail hembra en extremo superior ---
    translate([offset, 0, v_largo * 3])
        dovetail_female();
    
    // --- Dovetail macho en extremo inferior ---
    translate([0, 0, 0])
        rotate([180, 0, 0])
            dovetail_male();
}

// Renderizar por defecto
brazo_offset(offset = offset_lateral, v_largo = brazo_vertical, ancho = seccion_ancho, espesor = seccion_espesor);
