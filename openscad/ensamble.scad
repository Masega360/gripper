// ============================================================
// ENSAMBLE COMPLETO - Sistema Modular de Soporte
// ============================================================
// Genera el ensamble de las 3 capas apiladas con offsets
// correctos según las piezas seleccionadas.
//
// Uso: Ajustar los parámetros del Customizer de OpenSCAD
// ============================================================

use <lib/interfaz_dovetail.scad>
use <capa1/morsa_pcb.scad>
use <capa2/soporte_90.scad>
use <capa3/clamp_mesa.scad>

// === PARÁMETROS DE CONFIGURACIÓN (Customizer) ===

/* [Selección de Piezas] */
// Pieza para capa 1 (sujeción del PCB)
capa1_tipo = "morsa_pcb"; // [morsa_pcb]

// Pieza para capa 2 (soporte intermedio)
capa2_tipo = "soporte_90"; // [soporte_90]

// Pieza para capa 3 (fijación a mesa)
capa3_tipo = "clamp_mesa"; // [clamp_mesa]

/* [Parámetros de Capa 1 - Morsa PCB] */
morsa_apertura = 60; // [20:5:100]

/* [Parámetros de Capa 3 - Clamp Mesa] */
espesor_mesa = 25; // [18:1:35]

/* [Visualización] */
mostrar_capa1 = true;
mostrar_capa2 = true;
mostrar_capa3 = true;
explosionado = 0; // [0:5:50] Distancia de explosión entre capas

/* [Colores] */
color_capa1 = "SteelBlue";
color_capa2 = "Orange";
color_capa3 = "SeaGreen";

// === OFFSETS CALCULADOS ===
// Alturas de cada interfaz dovetail
dt_interface_h = 12.3; // Altura del bloque female dovetail

// Offset vertical del soporte (brazo vertical)
soporte_v_largo = 80;
soporte_espesor = 15;

// === ENSAMBLE ===
$fn = 60;

module ensamble() {
    // --- CAPA 3: Clamp de mesa (base del sistema) ---
    if (mostrar_capa3) {
        color(color_capa3)
        translate([0, 0, 0])
            clamp_mesa(espesor_mesa = espesor_mesa);
    }

    // --- CAPA 2: Soporte 90° ---
    // Se conecta al dovetail female de la capa 3
    if (mostrar_capa2) {
        color(color_capa2)
        translate([0, 0, explosionado])
            soporte_90();
    }

    // --- CAPA 1: Morsa PCB ---
    // Se conecta al dovetail female del extremo superior de capa 2
    if (mostrar_capa1) {
        color(color_capa1)
        translate([0, 0, soporte_v_largo + dt_interface_h + explosionado * 2])
            morsa_pcb(apertura = morsa_apertura);
    }
}

// Renderizar el ensamble
ensamble();
