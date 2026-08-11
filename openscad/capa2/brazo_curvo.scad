// ============================================================
// CAPA 2 - Brazo Curvo (sistema modular Gripper)
// ============================================================
// Arco de 90° con radio parametrizable. Curva suave en lugar
// de ángulo agudo. Más estético y con mejor distribución de
// esfuerzos que un codo recto.
// - Una punta: dovetail hembra
// - Otra punta: dovetail macho
// El arco se genera con rotate_extrude sobre una sección
// rectangular desplazada del eje Z.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
radio_curva      = 50;   // Radio del arco medido al centro de la sección (mm)
angulo_curva     = 90;   // Ángulo del arco (grados)
seccion_ancho    = 25;   // Ancho de la sección transversal (mm)
seccion_alto     = 15;   // Alto/espesor de la sección transversal (mm)
extension_recta  = 15;   // Extensión recta en cada punta para dovetails (mm)

module brazo_curvo(radio = 50, angulo = 90, ancho = 25, alto = 15) {
    
    // --- Arco principal ---
    // rotate_extrude gira un perfil 2D del plano XY alrededor del eje Z.
    // X = distancia radial, Y = altura (se convierte en Z tras extrusión).
    // El perfil se posiciona a distancia 'radio' del eje Z.
    rotate_extrude(angle = angulo, $fn = 120)
        translate([radio - alto/2, -ancho/2])
            square([alto, ancho]);
    
    // --- Extensión recta en punta de inicio (ángulo 0°) ---
    // A ángulo 0°, la punta está en dirección X positiva
    translate([radio, 0, -extension_recta])
        translate([-alto/2, -ancho/2, 0])
            cube([alto, ancho, extension_recta]);
    
    // --- Extensión recta en punta final (ángulo 90°) ---
    // A ángulo 90°, la punta está en dirección Y positiva
    rotate([0, 0, angulo])
        translate([radio, 0, 0])
            translate([-alto/2, -ancho/2, 0])
                cube([alto, ancho, extension_recta]);
    
    // --- Dovetail macho en la punta de inicio ---
    translate([radio, 0, -extension_recta])
        rotate([180, 0, 0])
            dovetail_male();
    
    // --- Dovetail hembra en la punta final ---
    rotate([0, 0, angulo])
        translate([radio, 0, extension_recta])
            dovetail_female();
}

// Renderizar por defecto
brazo_curvo(radio = radio_curva, angulo = angulo_curva, ancho = seccion_ancho, alto = seccion_alto);
