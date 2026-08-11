// ============================================================
// CAPA 3 - Base Adhesiva (Sistema Modular de Soporte)
// ============================================================
// Placa plana de 60x60x4mm con superficie inferior lisa para
// pegarle cinta doble faz industrial (3M VHB o similar).
// Dovetail hembra arriba. La solución cuando nada más funciona.
// Superficie inferior completamente plana para máxima adhesión.
// Bordes redondeados para evitar despegue por los cantos.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
placa_ancho = 60;           // Ancho de la placa (mm)
placa_largo = 60;           // Largo de la placa (mm)
placa_espesor = 4;          // Espesor total de la placa (mm)
radio_esquina = 6;          // Radio de redondeo esquinas (generoso para adhesión)
// Textura inferior (grilla para mejor adhesión de la cinta)
textura = false;            // Si true, agrega textura en la base
textura_profundidad = 0.3;  // Profundidad de la textura
textura_espaciado = 5;      // Espaciado entre líneas de textura
// Refuerzo central
refuerzo = true;            // Refuerzo bajo el dovetail
refuerzo_ancho = 30;        // Ancho del refuerzo
refuerzo_alto = 2;          // Alto extra del refuerzo (se suma al espesor)

module base_adhesiva() {
    difference() {
        union() {
            // Placa principal
            _placa();
            // Refuerzo central (si está habilitado)
            if (refuerzo)
                _refuerzo();
        }
        // Textura inferior (si está habilitada)
        if (textura)
            _textura_base();
    }
    // Dovetail hembra arriba
    _dovetail_arriba();
}

module _placa() {
    // Placa con esquinas muy redondeadas para mejor adhesión
    hull() {
        for (x = [radio_esquina, placa_ancho - radio_esquina])
            for (y = [radio_esquina, placa_largo - radio_esquina])
                translate([x, y, 0])
                    cylinder(r = radio_esquina, h = placa_espesor);
    }
}

module _refuerzo() {
    // Refuerzo adicional centrado donde va el dovetail
    // (distribuye mejor la carga sobre la cinta adhesiva)
    cx = (placa_ancho - refuerzo_ancho) / 2;
    cy = (placa_largo - refuerzo_ancho) / 2;
    translate([cx, cy, placa_espesor])
        hull() {
            for (x = [3, refuerzo_ancho - 3])
                for (y = [3, refuerzo_ancho - 3])
                    translate([x, y, 0])
                        cylinder(r = 3, h = refuerzo_alto);
        }
}

module _textura_base() {
    // Grilla de surcos en la cara inferior para mejorar adhesión
    for (x = [textura_espaciado : textura_espaciado : placa_ancho - textura_espaciado]) {
        translate([x - 0.2, 0, -0.1])
            cube([0.4, placa_largo, textura_profundidad + 0.1]);
    }
    for (y = [textura_espaciado : textura_espaciado : placa_largo - textura_espaciado]) {
        translate([0, y - 0.2, -0.1])
            cube([placa_ancho, 0.4, textura_profundidad + 0.1]);
    }
}

module _dovetail_arriba() {
    altura_total = placa_espesor + (refuerzo ? refuerzo_alto : 0);
    translate([placa_ancho/2, placa_largo/2, altura_total])
        dovetail_female();
}

// Renderizado por defecto
base_adhesiva();
