// ============================================================
// CAPA 2 - Soporte en ángulo de 120 grados (sistema modular Gripper)
// ============================================================
// Soporte con ángulo obtuso de 120°.
// - Extremo superior: dovetail hembra
// - Extremo inferior: dovetail macho
// - Gusset triangular para rigidez
// - Brazos de 70mm
// Útil cuando se necesita una inclinación suave/abierta.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
brazo_largo       = 70;   // Largo de cada brazo (mm)
seccion_ancho     = 25;   // Ancho de la sección (mm)
seccion_espesor   = 15;   // Espesor de la sección (mm)
angulo            = 120;  // Ángulo entre los brazos (grados)
gusset_tamano     = 20;   // Tamaño del refuerzo triangular (mm)

module soporte_120(largo = 70, ancho = 25, espesor = 15, ang = 120) {
    // --- Brazo inferior (base) - vertical ---
    translate([-espesor/2, -ancho/2, 0])
        cube([espesor, ancho, largo]);
    
    // --- Brazo superior (inclinado a 120°) ---
    translate([0, 0, largo])
        rotate([0, -(180 - ang), 0])
            translate([-espesor/2, -ancho/2, 0])
                cube([espesor, ancho, largo]);
    
    // --- Gusset (refuerzo) en la esquina interior ---
    // Refuerzo en la cara interna del ángulo
    translate([0, -ancho/2, largo])
        linear_extrude(height = ancho)
            gusset_120_perfil(espesor, gusset_tamano, ang);
    
    // --- Dovetail hembra en punta del brazo superior ---
    translate([0, 0, largo])
        rotate([0, -(180 - ang), 0])
            translate([0, 0, largo])
                dovetail_female();
    
    // --- Dovetail macho en extremo inferior ---
    translate([0, 0, 0])
        rotate([180, 0, 0])
            dovetail_male();
}

module gusset_120_perfil(espesor, tamano, ang) {
    // Triángulo de refuerzo adaptado al ángulo obtuso
    ang_medio = (180 - ang) / 2;  // 30 grados para 120°
    
    // Puntos del gusset en el lado interior del ángulo
    polygon(points = [
        [0, 0],
        [0, -tamano],
        [-tamano * sin(180 - ang), -tamano * cos(180 - ang)]
    ]);
}

// Renderizar por defecto
soporte_120(largo = brazo_largo, ancho = seccion_ancho, espesor = seccion_espesor, ang = angulo);
