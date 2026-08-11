// ============================================================
// CAPA 3 - Base Pesada (Sistema Modular de Soporte)
// ============================================================
// Base cuadrada gruesa con cavidad interna para rellenar con
// arena, plomo, monedas u otro material pesado (peso muerto).
// Dovetail hembra centrado arriba. Patas de goma en las esquinas.
// Para uso como base estable sin fijación mecánica.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
base_ancho = 80;            // Ancho de la base (mm)
base_largo = 80;            // Largo de la base (mm)
base_altura = 20;           // Altura total de la base (mm)
pared_lateral = 5;          // Espesor de paredes laterales (mm)
pared_fondo = 4;            // Espesor del fondo (mm)
pared_techo = 5;            // Espesor del techo (tapa superior) (mm)
pata_diametro = 10;         // Diámetro de las patas de goma
pata_altura = 3;            // Altura de las patas de goma
pata_offset = 8;            // Distancia de las patas al borde
radio_esquina = 3;          // Radio de redondeo de esquinas
// Tapa: la cavidad se llena antes de pegar/atornillar la tapa
tapa_tornillos = true;      // Si true, agrega agujeros para tornillos M3 en la tapa
tornillo_tapa_d = 3.2;      // Diámetro agujeros tornillo tapa

module base_pesada() {
    // Base principal con cavidad
    _cuerpo_base();
    // Patas de goma
    _patas();
    // Dovetail hembra arriba
    _dovetail_arriba();
}

module _cuerpo_base() {
    difference() {
        // Exterior redondeado
        _bloque_redondeado(base_ancho, base_largo, base_altura, radio_esquina);
        // Cavidad interna para peso
        translate([pared_lateral, pared_lateral, pared_fondo])
            _bloque_redondeado(
                base_ancho - 2*pared_lateral,
                base_largo - 2*pared_lateral,
                base_altura - pared_fondo - pared_techo + 0.1,
                radio_esquina - 1
            );
        // Agujeros para tornillos de tapa (opcionales)
        if (tapa_tornillos) {
            for (pos = _posiciones_tornillos_tapa())
                translate([pos[0], pos[1], base_altura - pared_techo - 0.1])
                    cylinder(d = tornillo_tapa_d, h = pared_techo + 0.2);
        }
    }
}

module _bloque_redondeado(ancho, largo, alto, radio) {
    hull() {
        for (x = [radio, ancho - radio])
            for (y = [radio, largo - radio])
                translate([x, y, 0])
                    cylinder(r = radio, h = alto);
    }
}

function _posiciones_tornillos_tapa() = [
    [12, 12],
    [base_ancho - 12, 12],
    [12, base_largo - 12],
    [base_ancho - 12, base_largo - 12]
];

module _patas() {
    posiciones = [
        [pata_offset, pata_offset],
        [base_ancho - pata_offset, pata_offset],
        [pata_offset, base_largo - pata_offset],
        [base_ancho - pata_offset, base_largo - pata_offset]
    ];
    color("DarkSlateGray")
    for (pos = posiciones) {
        translate([pos[0], pos[1], -pata_altura])
            cylinder(d = pata_diametro, h = pata_altura);
    }
}

module _dovetail_arriba() {
    translate([base_ancho/2, base_largo/2, base_altura])
        dovetail_female();
}

// Renderizado por defecto
base_pesada();
