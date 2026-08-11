// ============================================================
// CAPA 3 - Clamp Monitor (Sistema Modular de Soporte)
// ============================================================
// Clamp ancho que se agarra a la parte superior de un monitor
// o laptop (labio de 5-15mm, ancho 80mm). Dovetail hembra en
// la parte trasera (que queda mirando arriba cuando se monta).
// Para montar cámara web, luz LED, micrófono, etc. arriba
// del monitor sin adhesivos ni agujeros.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
clamp_ancho = 80;           // Ancho del clamp (mm)
labio_frontal = 15;         // Profundidad del labio frontal (mm)
labio_trasero = 20;         // Profundidad del labio trasero (mm)
apertura = 15;              // Apertura máxima (espesor de monitor) (mm)
apertura_min = 5;           // Apertura mínima aceptable (mm)
pared_espesor = 4;          // Espesor de paredes (mm)
pad_espesor = 2;            // Espesor del pad de protección
puente_alto = 15;           // Altura del puente sobre el monitor
radio_esquina = 3;          // Radio esquinas

// Plataforma para dovetail
plataforma_ancho = 40;      // Ancho de la plataforma trasera
plataforma_largo = 40;      // Largo de la plataforma
plataforma_alto = 5;        // Espesor plataforma

module clamp_monitor() {
    // Estructura tipo U invertida que abraza el borde del monitor
    _estructura_clamp();
    // Plataforma trasera con dovetail
    _plataforma_dovetail();
    // Pads protectores
    _pads_proteccion();
}

module _estructura_clamp() {
    // Labio frontal (el que se ve por delante del monitor)
    translate([0, 0, 0])
        _labio(labio_frontal);
    
    // Puente superior (conecta frente con atrás por arriba del monitor)
    translate([0, 0, apertura + pared_espesor])
        cube([clamp_ancho, labio_frontal + labio_trasero + pared_espesor, pared_espesor]);
    
    // Labio trasero (el que va por detrás del monitor)
    translate([0, labio_frontal + pared_espesor - pared_espesor, 0])
        cube([clamp_ancho, pared_espesor, apertura + pared_espesor * 2]);
    
    // Extensión trasera inferior (labio que agarra por atrás)
    translate([0, labio_frontal + pared_espesor, 0])
        cube([clamp_ancho, labio_trasero, pared_espesor]);
}

module _labio(profundidad) {
    // Labio en forma de L
    cube([clamp_ancho, profundidad, pared_espesor]);
}

module _plataforma_dovetail() {
    // Plataforma en la parte trasera superior (donde va el dovetail)
    px = (clamp_ancho - plataforma_ancho) / 2;
    py = labio_frontal + pared_espesor;
    pz = apertura + pared_espesor * 2;
    
    translate([px, py, pz])
        cube([plataforma_ancho, plataforma_largo, plataforma_alto]);
    
    // Dovetail hembra arriba de la plataforma
    translate([clamp_ancho/2, py + plataforma_largo/2, pz + plataforma_alto])
        dovetail_female();
}

module _pads_proteccion() {
    // Pads de silicona/goma para no rayar el monitor
    color("DarkSlateGray") {
        // Pad frontal interior (toca la pantalla por delante)
        translate([5, labio_frontal - pad_espesor, pared_espesor])
            cube([clamp_ancho - 10, pad_espesor, apertura]);
        // Pad trasero interior (toca el monitor por detrás)
        translate([5, labio_frontal + pared_espesor, pared_espesor])
            cube([clamp_ancho - 10, pad_espesor, apertura]);
    }
}

// Renderizado por defecto
clamp_monitor();

// Monitor fantasma para referencia visual
%translate([- 10, labio_frontal, pared_espesor + pad_espesor])
    cube([clamp_ancho + 20, pared_espesor + 2, apertura - pad_espesor * 2]);
