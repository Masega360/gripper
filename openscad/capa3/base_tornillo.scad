// ============================================================
// CAPA 3 - Base Tornillo (Sistema Modular de Soporte)
// ============================================================
// Simple placa de 50x50mm con un agujero central grande (8mm)
// para atornillar a cualquier superficie con un solo
// tornillo/bulón. Dovetail hembra arriba.
// Lo más minimalista y universal. Un tornillo y listo.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
placa_ancho = 50;           // Ancho de la placa (mm)
placa_largo = 50;           // Largo de la placa (mm)
placa_espesor = 8;          // Espesor de la placa (mm)
tornillo_d = 8;             // Diámetro del agujero central (mm)
avellanado_d = 16;          // Diámetro del avellanado (para cabeza de bulón)
avellanado_prof = 4;        // Profundidad del avellanado
radio_esquina = 5;          // Radio de redondeo esquinas
// Ranura anti-rotación (opcional)
ranura_antirrotacion = true;  // Ranura que evita que la pieza gire sobre el tornillo
ranura_ancho = 3;           // Ancho de la ranura
ranura_largo = 20;          // Largo de la ranura (en vez de agujero redondo)

module base_tornillo() {
    difference() {
        // Placa principal
        _placa();
        // Agujero central
        _agujero_central();
    }
    // Dovetail hembra arriba
    _dovetail_arriba();
}

module _placa() {
    hull() {
        for (x = [radio_esquina, placa_ancho - radio_esquina])
            for (y = [radio_esquina, placa_largo - radio_esquina])
                translate([x, y, 0])
                    cylinder(r = radio_esquina, h = placa_espesor);
    }
}

module _agujero_central() {
    cx = placa_ancho / 2;
    cy = placa_largo / 2;
    
    // Agujero pasante principal
    translate([cx, cy, -0.1])
        cylinder(d = tornillo_d, h = placa_espesor + 0.2);
    
    // Avellanado en la parte inferior (la cabeza queda flush)
    translate([cx, cy, -0.1])
        cylinder(d = avellanado_d, h = avellanado_prof + 0.1);
    
    // Ranura anti-rotación (opcional, convierte el agujero redondo en ovalado)
    if (ranura_antirrotacion) {
        translate([cx - ranura_ancho/2, cy - ranura_largo/2, -0.1])
            cube([ranura_ancho, ranura_largo, placa_espesor + 0.2]);
    }
}

module _dovetail_arriba() {
    translate([placa_ancho/2, placa_largo/2, placa_espesor])
        dovetail_female();
}

// Renderizado por defecto
base_tornillo();
