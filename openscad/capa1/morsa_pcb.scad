// ============================================================
// CAPA 1 - MORSA PARA PCB (Sistema Modular de Soporte)
// ============================================================
// Morsa ajustable que sujeta el PCB por los bordes laterales.
// Rango de apertura: 20mm a 100mm
// Ajuste: tornillo/varilla roscada M4
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros generales ---
mordaza_alto = 15;
mordaza_grosor = 8;
dientes_profundidad = 3;
dientes_paso = 2.5;
num_dientes = 5;

riel_largo = 120;
riel_ancho = 16;
riel_alto = 6;
guia_ancho = 10;
guia_alto = 3;

tornillo_d = 4;
tornillo_holgura = 4.3;
tuerca_d = 8;
tuerca_alto = 3.2;

base_mordaza_alto = 8;

module dientes_serrado(alto, ancho, profundidad, paso) {
    num = floor(alto / paso);
    for (i = [0 : num - 1]) {
        translate([0, 0, i * paso])
            linear_extrude(height = paso)
                polygon(points = [
                    [0, 0],
                    [profundidad, ancho / 2],
                    [0, ancho]
                ]);
    }
}

module mordaza(lado = "izq") {
    espejo = (lado == "der") ? 1 : 0;
    mirror([espejo, 0, 0]) {
        union() {
            difference() {
                translate([0, -riel_ancho / 2, 0])
                    cube([mordaza_grosor + 4, riel_ancho, base_mordaza_alto]);
                translate([-1, -guia_ancho / 2, -0.1])
                    cube([mordaza_grosor + 6, guia_ancho, guia_alto + 0.1]);
                translate([mordaza_grosor / 2 + 2, 0, -1])
                    cylinder(d = tornillo_holgura, h = base_mordaza_alto + 2);
            }
            translate([0, -riel_ancho / 2, base_mordaza_alto])
                cube([mordaza_grosor, riel_ancho, mordaza_alto]);
            translate([mordaza_grosor, -riel_ancho / 2, base_mordaza_alto])
                dientes_serrado(
                    alto = mordaza_alto,
                    ancho = riel_ancho,
                    profundidad = dientes_profundidad,
                    paso = dientes_paso
                );
        }
    }
}

module mordaza_con_tuerca() {
    difference() {
        mordaza(lado = "izq");
        translate([mordaza_grosor / 2 + 2, 0, base_mordaza_alto / 2])
            rotate([0, 0, 30])
                cylinder(d = tuerca_d, h = tuerca_alto + 0.2, $fn = 6, center = true);
    }
}

module mordaza_pasante() {
    mordaza(lado = "der");
}

module riel_base() {
    difference() {
        union() {
            translate([-riel_largo / 2, -riel_ancho / 2, -riel_alto])
                cube([riel_largo, riel_ancho, riel_alto]);
            translate([-riel_largo / 2, -guia_ancho / 2, -riel_alto])
                cube([riel_largo, guia_ancho, riel_alto + guia_alto]);
        }
        // Placeholder for future modifications
        translate([0, 0, 0]) { }
    }
    translate([0, 0, -riel_alto])
        rotate([180, 0, 0])
            dovetail_male();
}

module tornillo_m4(largo) {
    color("DimGray")
        rotate([0, 90, 0])
            cylinder(d = tornillo_d, h = largo, center = true);
}

module morsa_pcb(apertura = 60) {
    ap = max(20, min(100, apertura));
    offset_mordaza = ap / 2;

    riel_base();

    translate([-offset_mordaza - mordaza_grosor - dientes_profundidad, 0, 0])
        mordaza_con_tuerca();

    translate([offset_mordaza + mordaza_grosor + dientes_profundidad, 0, 0])
        mordaza_pasante();

    largo_tornillo = ap + 2 * (mordaza_grosor + 4) + 10;
    translate([0, 0, base_mordaza_alto / 2])
        tornillo_m4(largo_tornillo);
}

// Renderizado por defecto
morsa_pcb(apertura = 60);
