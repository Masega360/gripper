// ============================================================
// interfaz_dovetail.scad
// Módulo de interfaz universal tipo cola de milano (dovetail)
// Sistema modular de soporte - Interfaz macho/hembra con
// fijación por tornillo M4
// ============================================================

$fn = 60; // Resolución para curvas

// === PARÁMETROS PRINCIPALES ===

// Dimensiones del rail trapezoidal (macho)
dt_base     = 20;   // Base inferior del trapecio (mm)
dt_top      = 14;   // Base superior del trapecio (mm)
dt_height   = 8;    // Altura del perfil trapezoidal (mm)
dt_length   = 40;   // Largo del rail (mm)

// Tolerancia de ajuste (se aplica en cada cara de la hembra)
dt_tol      = 0.3;  // Tolerancia por lado (mm)

// Tornillo de fijación M4
m4_diam     = 4.0;  // Diámetro del tornillo M4
m4_head_diam = 7.5; // Diámetro de la cabeza del tornillo M4
m4_head_h   = 3.5;  // Altura de la cabeza del tornillo
m4_clear    = 0.3;  // Holgura para paso libre del tornillo

// Pared de la hembra (material alrededor del canal)
wall_thick  = 4;    // Espesor de pared lateral (mm)
wall_bottom = 4;    // Espesor de pared inferior (mm)

// Knob / Perilla
knob_diam   = 18;   // Diámetro exterior de la perilla
knob_height = 10;   // Altura total de la perilla
knob_grip_n = 12;   // Número de estrías/agarre
knob_grip_d = 1.2;  // Profundidad de las estrías
knob_nut_af = 7.0;  // Tuerca M4: distancia entre caras (across flats)
knob_nut_h  = 3.2;  // Altura de la tuerca M4

// Demo: poner en true para visualizar ambas piezas separadas
demo = true;

// === MÓDULOS ===

module dovetail_profile_2d(base, top, height) {
    polygon(points = [
        [-base/2, 0],
        [ base/2, 0],
        [ top/2,  height],
        [-top/2,  height]
    ]);
}

module dovetail_male() {
    rotate([90, 0, 0])
    translate([0, 0, -dt_length/2])
    linear_extrude(height = dt_length)
        dovetail_profile_2d(dt_base, dt_top, dt_height);
}

module dovetail_female() {
    fem_width  = dt_base + 2*wall_thick;
    fem_height = dt_height + wall_bottom + dt_tol;
    fem_length = dt_length;
    canal_base   = dt_base + 2*dt_tol;
    canal_top    = dt_top + 2*dt_tol;
    canal_height = dt_height + dt_tol;
    bolt_x = 0;
    bolt_y = 0;
    
    difference() {
        translate([-fem_width/2, -fem_length/2, 0])
            cube([fem_width, fem_length, fem_height]);
        
        translate([0, 0, wall_bottom])
        rotate([90, 0, 0])
        translate([0, 0, -fem_length/2 - 0.1])
        linear_extrude(height = fem_length + 0.2)
            dovetail_profile_2d(canal_base, canal_top, canal_height);
        
        translate([bolt_x, bolt_y, -0.1])
            cylinder(d = m4_diam + 2*m4_clear, h = fem_height + 0.2);
        
        translate([bolt_x, bolt_y, -0.1])
            cylinder(d = m4_head_diam + 2*m4_clear, h = m4_head_h + 0.1);
    }
}

module knob_m4() {
    difference() {
        union() {
            cylinder(d = knob_diam, h = knob_height);
            translate([0, 0, knob_height - 1.5])
                cylinder(d1 = knob_diam, d2 = knob_diam - 2, h = 1.5);
        }
        
        for (i = [0 : knob_grip_n - 1]) {
            angle = i * 360 / knob_grip_n;
            rotate([0, 0, angle])
            translate([knob_diam/2, 0, -0.1])
                cylinder(d = knob_grip_d * 2, h = knob_height + 0.3);
        }
        
        translate([0, 0, -0.1])
            cylinder(d = knob_nut_af / cos(30), h = knob_nut_h + 0.1, $fn = 6);
        
        translate([0, 0, -0.1])
            cylinder(d = m4_diam + m4_clear, h = knob_height + 0.3);
    }
}

// === DEMO ===
if (demo) {
    color("SteelBlue")
    translate([0, 0, 0])
        dovetail_male();
    
    color("Orange")
    translate([dt_base + wall_thick + 10, 0, 0])
        dovetail_female();
    
    color("SeaGreen")
    translate([0, 0, -(knob_height + 5)])
    translate([dt_base + wall_thick + 10, 0, 0])
        knob_m4();
}
