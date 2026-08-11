// ============================================================
// CAPA 3 - Clamp de Mesa (Sistema Modular de Soporte)
// ============================================================
// Mordaza tipo C para borde de escritorio.
// Pad superior amplio + dovetail_female() para recibir capa 2.
// Tornillo M6 con knob aprieta desde abajo.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros globales ---
apertura_max = 35;
garganta = 50;
pared = 6;
pad_superior = [40, 40, 5];
tornillo_d = 6;
knob_d = 25;
knob_h = 12;
pad_goma_d = 14;
pad_goma_h = 3;

ancho_cuerpo = pad_superior[0];

module clamp_mesa(espesor_mesa = 25) {
    assert(espesor_mesa >= 18 && espesor_mesa <= apertura_max,
        "El espesor de mesa debe estar entre 18mm y 35mm");
    
    difference() {
        union() {
            _pad_superior();
            _brazo_vertical();
            _mandibula_inferior();
        }
        _agujero_tornillo();
    }
    _dovetail_en_pad();
    _knob_tornillo();
    _pad_goma();
}

module _pad_superior() {
    translate([0, 0, apertura_max + pared])
        hull() {
            for (x = [3, pad_superior[0] - 3])
                for (y = [3, garganta - 3])
                    translate([x, y, 0])
                        cylinder(r = 3, h = pad_superior[2]);
        }
}

module _brazo_vertical() {
    translate([0, 0, 0])
        cube([ancho_cuerpo, pared, apertura_max + pared + pad_superior[2]]);
    translate([0, pared, apertura_max + pared])
        cube([ancho_cuerpo, 8, pared]);
}

module _mandibula_inferior() {
    translate([0, 0, 0])
        cube([ancho_cuerpo, garganta, pared]);
}

module _agujero_tornillo() {
    pos_x = ancho_cuerpo / 2;
    pos_y = garganta / 2 + pared;
    translate([pos_x, pos_y, -1])
        cylinder(d = tornillo_d, h = pared + 2);
}

module _dovetail_en_pad() {
    translate([ancho_cuerpo / 2, garganta / 2, apertura_max + pared + pad_superior[2]])
        dovetail_female();
}

module _knob_tornillo() {
    pos_x = ancho_cuerpo / 2;
    pos_y = garganta / 2 + pared;
    translate([pos_x, pos_y, -knob_h]) {
        difference() {
            union() {
                cylinder(d = knob_d, h = knob_h);
                for (ang = [0, 60, 120, 180, 240, 300])
                    rotate([0, 0, ang])
                        translate([knob_d/2 - 2, 0, 0])
                            cylinder(d = 8, h = knob_h - 2);
            }
            translate([0, 0, 2])
                cylinder(d = 11.5, h = 5.5, $fn = 6);
            translate([0, 0, -1])
                cylinder(d = tornillo_d, h = knob_h + 2);
        }
    }
}

module _pad_goma() {
    pos_x = ancho_cuerpo / 2;
    pos_y = garganta / 2 + pared;
    color("DarkSlateGray")
    translate([pos_x, pos_y, pared])
        cylinder(d = pad_goma_d, h = pad_goma_h);
}

// Renderizado por defecto
clamp_mesa(espesor_mesa = 25);

// Mesa fantasma para referencia visual
%translate([0, pared, pared])
    cube([ancho_cuerpo + 20, garganta + 20, 25]);
