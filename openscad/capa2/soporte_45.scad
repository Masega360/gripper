// ============================================================
// CAPA 2 - Soporte en ángulo de 45 grados (sistema modular Gripper)
// ============================================================
// Similar al soporte_90 pero con un ángulo de 45°.
// - Extremo superior: dovetail hembra
// - Extremo inferior: dovetail macho
// - Gusset triangular para rigidez
// - Brazos de 70mm
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
brazo_largo       = 70;   // Largo de cada brazo (mm)
seccion_ancho     = 25;   // Ancho de la sección (mm)
seccion_espesor   = 15;   // Espesor de la sección (mm)
angulo            = 45;   // Ángulo entre los brazos (grados)
gusset_tamano     = 25;   // Tamaño del refuerzo triangular (mm)

module soporte_45(largo = 70, ancho = 25, espesor = 15, ang = 45) {
    // --- Brazo inferior (base) ---
    translate([-espesor/2, -ancho/2, 0])
        cube([espesor, ancho, largo]);
    
    // --- Brazo superior (inclinado a 45°) ---
    translate([0, 0, largo])
        rotate([0, -(180 - ang), 0])
            translate([-espesor/2, -ancho/2, 0])
                cube([espesor, ancho, largo]);
    
    // --- Gusset (refuerzo) en la esquina interior ---
    translate([0, -ancho/2, largo])
        rotate([0, 0, 0])
            linear_extrude(height = ancho)
                gusset_perfil(espesor, gusset_tamano, ang);
    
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

module gusset_perfil(espesor, tamano, ang) {
    // Triángulo de refuerzo en el plano XZ
    // Se calcula según el ángulo interior
    ang_rad = (180 - ang);
    dx = tamano * cos(ang_rad/2);
    dz = tamano * sin(ang_rad/2);
    
    polygon(points = [
        [0, 0],
        [-tamano * sin((180-ang)/2), -tamano * cos((180-ang)/2)],
        [espesor/4, -tamano/2]
    ]);
}

// Renderizar por defecto
soporte_45(largo = brazo_largo, ancho = seccion_ancho, espesor = seccion_espesor, ang = angulo);
