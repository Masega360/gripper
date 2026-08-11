// ============================================================
// CAPA 2 - Multi Mount (sistema modular Gripper)
// ============================================================
// Placa plana con múltiples dovetail hembra para montar
// varios dispositivos de capa 1 en un solo soporte de capa 3.
// - 3 dovetail hembra en línea (separados 50mm)
// - 1 dovetail macho abajo (conexión a capa 3)
// Ideal para montar múltiples herramientas/accesorios.
// ============================================================

use <../lib/interfaz_dovetail.scad>

$fn = 60;

// --- Parámetros configurables ---
num_hembras       = 3;     // Número de dovetails hembra
separacion        = 50;    // Separación entre hembras (mm)
placa_espesor     = 8;     // Espesor de la placa (mm)
placa_ancho       = 45;    // Ancho de la placa (profundidad Y) (mm)
refuerzo_alto     = 25;    // Alto del refuerzo/pedestal central (mm)
seccion_pedestal  = 25;    // Ancho del pedestal de conexión (mm)

module multi_mount(n_hembras = 3, sep = 50, espesor = 8) {
    placa_largo = (n_hembras - 1) * sep + 50; // Largo total de la placa
    
    // --- Placa principal ---
    translate([-placa_largo/2, -placa_ancho/2, refuerzo_alto])
        cube([placa_largo, placa_ancho, espesor]);
    
    // --- Pedestal central (conecta placa con dovetail macho) ---
    translate([-seccion_pedestal/2, -seccion_pedestal/2, 0])
        cube([seccion_pedestal, seccion_pedestal, refuerzo_alto]);
    
    // --- Refuerzos/costillas laterales ---
    // Costilla izquierda
    translate([0, -placa_ancho/2, 0])
        linear_extrude(height = placa_ancho)
            polygon(points = [
                [-seccion_pedestal/2, 0],
                [-placa_largo/3, refuerzo_alto],
                [-seccion_pedestal/2, refuerzo_alto]
            ]);
    
    // Costilla derecha
    translate([0, -placa_ancho/2, 0])
        linear_extrude(height = placa_ancho)
            polygon(points = [
                [seccion_pedestal/2, 0],
                [placa_largo/3, refuerzo_alto],
                [seccion_pedestal/2, refuerzo_alto]
            ]);
    
    // --- Dovetails hembra en la placa superior ---
    for (i = [0 : n_hembras - 1]) {
        x_pos = -((n_hembras - 1) * sep) / 2 + i * sep;
        translate([x_pos, 0, refuerzo_alto + espesor])
            dovetail_female();
    }
    
    // --- Dovetail macho en la base ---
    translate([0, 0, 0])
        rotate([180, 0, 0])
            dovetail_male();
}

// Renderizar por defecto
multi_mount(n_hembras = num_hembras, sep = separacion, espesor = placa_espesor);
