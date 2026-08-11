// ============================================================
// CAPA 3 - Clip Riel DIN (Sistema Modular de Soporte)
// ============================================================
// Clip que engancha en riel DIN estándar de 35mm (tipo omega,
// el de tableros eléctricos). Mecanismo tipo snap-fit con
// lengüeta flexible. Dovetail hembra arriba.
// Para montar el sistema dentro de tableros eléctricos o
// cualquier riel DIN de 35mm.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
// Dimensiones del riel DIN estándar (EN 60715 TH35)
riel_ancho = 35;            // Ancho del riel DIN (mm)
riel_alto = 7.5;            // Altura del labio del riel (mm)
riel_espesor = 1;           // Espesor de la chapa del riel

// Dimensiones del clip
clip_ancho = 45;            // Ancho total del clip (mm)
clip_largo = 20;            // Largo (profundidad) del clip (mm)
clip_alto_base = 10;        // Altura de la base sobre el riel (mm)
pared = 3;                  // Espesor de paredes (mm)
gancho_profundidad = 3;     // Profundidad de los ganchos que agarran el riel
gancho_espesor = 2.5;       // Espesor de la lengüeta del gancho
snap_desplazamiento = 0.8;  // Cuánto se deflecta el snap-fit (mm)
tolerancia = 0.3;           // Tolerancia general

module riel_din() {
    difference() {
        union() {
            // Base superior
            _base_superior();
            // Gancho fijo (lado izquierdo)
            _gancho_fijo();
            // Gancho flexible snap-fit (lado derecho)
            _gancho_snap();
        }
        // Canal para el riel DIN
        _canal_riel();
    }
    // Dovetail hembra arriba
    _dovetail_arriba();
}

module _base_superior() {
    // Placa superior que cubre el riel
    translate([0, 0, riel_alto + tolerancia])
        cube([clip_ancho, clip_largo, clip_alto_base]);
}

module _gancho_fijo() {
    // Gancho izquierdo - fijo, se engancha por debajo del labio del riel
    translate([0, 0, 0]) {
        // Pared vertical
        cube([pared, clip_largo, riel_alto + tolerancia + clip_alto_base]);
        // Labio inferior (gancho)
        translate([pared - 0.1, 0, 0])
            cube([gancho_profundidad + 0.1, clip_largo, gancho_espesor]);
    }
}

module _gancho_snap() {
    // Gancho derecho - flexible, con rampa para snap-fit
    translate([clip_ancho - pared, 0, 0]) {
        // Pared vertical (más delgada para flexionar)
        cube([pared, clip_largo, riel_alto + tolerancia + clip_alto_base]);
        // Lengüeta flexible con gancho
        translate([-gancho_profundidad + 0.1, 0, 0]) {
            // Gancho propiamente dicho
            cube([gancho_profundidad, clip_largo, gancho_espesor]);
            // Rampa de entrada (facilita el clip)
            translate([0, 0, gancho_espesor])
                linear_extrude(height = 2)
                    polygon([
                        [0, 0],
                        [0, clip_largo],
                        [-snap_desplazamiento, clip_largo],
                        [-snap_desplazamiento, 0]
                    ]);
        }
    }
    // Corte de flexión (ranura que permite que la lengüeta se abra)
    // Se implementa como un slot en la base
}

module _canal_riel() {
    // Espacio donde entra el riel DIN
    riel_pos_x = (clip_ancho - riel_ancho) / 2;
    translate([riel_pos_x, -0.1, gancho_espesor])
        cube([riel_ancho, clip_largo + 0.2, riel_alto + tolerancia * 2]);
    // Ranuras de flexión para el snap-fit
    translate([clip_ancho - pared - 1, clip_largo * 0.15, -0.1])
        cube([1.2, clip_largo * 0.7, riel_alto + tolerancia + clip_alto_base * 0.6]);
}

module _dovetail_arriba() {
    translate([clip_ancho/2, clip_largo/2, riel_alto + tolerancia + clip_alto_base])
        dovetail_female();
}

// Renderizado por defecto
riel_din();

// Riel DIN fantasma para referencia visual
%translate([(clip_ancho - 35)/2, -5, 2.5]) {
    // Perfil simplificado del riel DIN omega
    cube([35, clip_largo + 10, 1]);
    translate([0, 0, 0]) cube([3, clip_largo + 10, 7.5]);
    translate([32, 0, 0]) cube([3, clip_largo + 10, 7.5]);
}
