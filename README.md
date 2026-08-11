# 🔩 Gripper - Sistema Modular de Soportes 3D

> Sistema modular de soportes impresos en 3D para sujetar PCBs, componentes electrónicos y herramientas. Diseñá, combiná y exportá STL desde una app web con visor 3D en tiempo real. Tipo Klipper pero para agarrar cosas.

![Status](https://img.shields.io/badge/status-en%20desarrollo-yellow)
![License](https://img.shields.io/badge/license-MIT-blue)
![Node](https://img.shields.io/badge/node-18%2B-green)

---

## ¿Qué es esto?

Si alguna vez quisiste un soporte **exacto** para tu PCB, tu multímetro o esa plaqueta rara que no entra en nada... este proyecto es para vos.

**Gripper** es un sistema de 3 capas apilables conectadas por una interfaz **dovetail** (cola de milano) estándar. Cada capa cumple una función y se puede intercambiar libremente:

- **Capa 1** 🔵 — La herramienta (morsa PCB, pinza, holder de componentes)
- **Capa 2** 🟢 — El soporte estructural (brazo 90°, rótula, extensión)
- **Capa 3** 🟠 — La fijación a mesa (clamp tipo C, ventosa, base magnética)

La app web te deja elegir piezas de cada capa, ajustar parámetros y generar el STL listo para imprimir. También tiene un módulo de IA que genera piezas custom a partir de una foto.

---

## 🏗️ Diagrama del Sistema

```
┌─────────────────────────────────────────────┐
│           CAPA 1 - HERRAMIENTA              │
│  (morsa PCB, holder, pinza, etc.)           │
│                                             │
│  ┌───────────────────────────────────────┐  │
│  │ ▼▼▼▼▼  DOVETAIL MALE  ▼▼▼▼▼         │  │
│  └───┘ └───┘ └───┘ └───┘ └───┘──────────┘  │
├═════════════════════════════════════════════╡
│  ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐──────────┐  │
│  │ ▲▲▲▲▲  DOVETAIL FEMALE  ▲▲▲▲▲        │  │
│  └───────────────────────────────────────┘  │
│           CAPA 2 - SOPORTE                  │
│  (brazo 90°, rótula, extensión)             │
│  ┌───────────────────────────────────────┐  │
│  │ ▼▼▼▼▼  DOVETAIL MALE  ▼▼▼▼▼         │  │
│  └───┘ └───┘ └───┘ └───┘ └───┘──────────┘  │
├═════════════════════════════════════════════╡
│  ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐──────────┐  │
│  │ ▲▲▲▲▲  DOVETAIL FEMALE  ▲▲▲▲▲        │  │
│  └───────────────────────────────────────┘  │
│           CAPA 3 - FIJACIÓN                 │
│  (clamp mesa, ventosa, base magnética)      │
│                                             │
│         ════════════════════                │
│              M E S A                        │
└─────────────────────────────────────────────┘

    Interfaz dovetail: riel trapezoidal + knob M4
    Permite intercambiar cualquier capa sin herramientas
```

---

## 📸 Screenshots

| Vista | Preview |
|-------|---------|
| Ensamble Builder | ![Ensamble](docs/screenshots/ensamble-builder.png) |
| Visor 3D | ![Visor](docs/screenshots/viewer-3d.png) |
| Generador de Cama | ![Cama](docs/screenshots/cama-generator.png) |
| Diseñador IA | ![IA](docs/screenshots/ia-designer.png) |

> 📷 *Screenshots próximamente — el proyecto está en desarrollo activo*

---

## 📁 Arquitectura del Proyecto

Monorepo con 3 módulos independientes:

```
gripper/
├── openscad/                  # Librería de piezas paramétricas
│   ├── lib/
│   │   └── interfaz_dovetail.scad   # Módulos dovetail_male, dovetail_female, knob_m4
│   ├── capa1/
│   │   └── morsa_pcb.scad           # Morsa PCB apertura 20-100mm
│   ├── capa2/
│   │   └── soporte_90.scad          # Soporte L 90° con gusset
│   ├── capa3/
│   │   └── clamp_mesa.scad          # Clamp tipo C para mesa
│   ├── ensamble.scad                # Ensamble 3 capas (Customizer)
│   ├── cama_impresion.scad          # Layout para cama 220x220
│   └── catalogo.json                # Catálogo con params, defaults y rangos
│
├── backend/                   # API Node.js + Express
│   ├── src/
│   │   ├── index.js                 # Server Express :3001
│   │   ├── config.js                # Configuración desde .env
│   │   ├── routes/
│   │   │   ├── catalogo.js          # GET catálogo de piezas
│   │   │   ├── ensambles.js         # POST generar ensamble → STL
│   │   │   ├── cama.js              # POST layout cama → STL
│   │   │   └── ia.js                # POST imagen → pieza custom
│   │   └── services/
│   │       ├── openscad.js          # Wrapper CLI OpenSCAD
│   │       ├── cama.js              # Algoritmo layout row-based
│   │       └── ia.js                # Integración API de visión
│   ├── package.json
│   └── .env.example
│
├── frontend/                  # React + Vite + Three.js
│   ├── src/
│   │   ├── App.jsx                  # Layout con tabs
│   │   ├── components/
│   │   │   ├── EnsambleBuilder.jsx  # Builder principal 3 capas
│   │   │   ├── CapaSelector.jsx     # Selector con búsqueda
│   │   │   ├── PiezaCard.jsx        # Card de pieza
│   │   │   ├── Viewer3D.jsx         # Visor Three.js
│   │   │   ├── CamaGenerator.jsx    # Generador de cama
│   │   │   └── IADesigner.jsx       # Diseñador con IA
│   │   ├── hooks/
│   │   │   └── useApi.js            # Hooks para fetch
│   │   └── styles/
│   │       └── global.css           # Dark theme
│   ├── package.json
│   └── vite.config.js               # Proxy a backend
│
├── README.md
└── LICENSE
```

---

## ⚙️ Requisitos

| Requisito | Versión | Notas |
|-----------|---------|-------|
| **Node.js** | 18+ | Para correr backend y frontend |
| **OpenSCAD** | 2021+ | Debe estar en PATH (`openscad --version` tiene que funcionar) |
| **Impresora 3D** | — | Opcional, solo si querés imprimir los STL |

### Instalación de OpenSCAD

- **Windows**: Descargar de [openscad.org](https://openscad.org/downloads.html) y agregar al PATH
- **Linux**: `sudo apt install openscad`
- **Mac**: `brew install openscad`

Verificar: `openscad --version`

---

## 🚀 Setup Rápido

```bash
# 1. Clonar el repo
git clone https://github.com/tu-usuario/gripper.git
cd gripper

# 2. Backend
cd backend
npm install
cp .env.example .env
# Editar .env con tus paths y API keys
npm run dev

# 3. Frontend (otra terminal)
cd frontend
npm install
npm run dev
```

El frontend corre en `http://localhost:5173` y el backend en `http://localhost:3001`.

### Variables de entorno (.env)

```env
PORT=3001
OPENSCAD_PATH=openscad          # o path completo si no está en PATH
OUTPUT_DIR=./output              # donde se guardan los STL generados
VISION_API_KEY=tu-api-key       # para el feature de IA (opcional)
VISION_API_URL=https://...      # endpoint de la API de visión
```

---

## 🎮 Uso — Flujo de la App

### 1. Armar un ensamble

1. Abrí la app en el browser → tab **"Ensamble"**
2. Elegí una pieza de **Capa 1** (ej: morsa PCB)
3. Elegí una pieza de **Capa 2** (ej: soporte 90°)
4. Elegí una pieza de **Capa 3** (ej: clamp mesa)
5. Ajustá los parámetros (apertura, espesor mesa, etc.)
6. Preview en el visor 3D 🎯
7. Click **"Generar STL"** → se descarga el archivo listo para el slicer

### 2. Generar cama de impresión

1. Tab **"Cama"** → elegí preset de impresora (Ender 3, Prusa, custom)
2. Seleccioná las piezas que querés imprimir juntas
3. El algoritmo las acomoda automáticamente con spacing de 5mm
4. **"Generar"** → STL con todas las piezas posicionadas

### 3. Diseñar con IA

1. Tab **"IA"** → subí una foto de tu componente/herramienta
2. Opcionalmente describí qué necesitás
3. La IA analiza dimensiones y puntos de agarre
4. Genera código OpenSCAD con la interfaz dovetail incluida
5. Descargá el STL de tu pieza custom

---

## 📡 API Endpoints

| Método | Endpoint | Descripción | Body/Params |
|--------|----------|-------------|-------------|
| `GET` | `/api/catalogo` | Lista completa del catálogo | — |
| `GET` | `/api/catalogo/:capa` | Piezas de una capa específica | `capa`: 1, 2 o 3 |
| `POST` | `/api/ensamble` | Genera STL de ensamble completo | `{ capa1, capa2, capa3, params }` |
| `POST` | `/api/cama` | Genera layout de cama de impresión | `{ piezas[], cama_x, cama_y, spacing }` |
| `POST` | `/api/ia/generar` | Genera pieza custom con IA | `multipart: imagen + descripcion` |

### Ejemplo: Generar ensamble

```bash
curl -X POST http://localhost:3001/api/ensamble \
  -H "Content-Type: application/json" \
  -d '{
    "capa1": "morsa_pcb",
    "capa2": "soporte_90",
    "capa3": "clamp_mesa",
    "params": {
      "apertura": 60,
      "espesor_mesa": 25
    }
  }' \
  --output ensamble.stl
```

---

## ➕ Cómo Agregar Nuevas Piezas al Catálogo

### 1. Crear el archivo .scad

Creá tu pieza en la carpeta de la capa correspondiente:

```
openscad/capa1/mi_nueva_pieza.scad
```

**Importante**: Tu pieza DEBE incluir la interfaz dovetail:

```openscad
use <../lib/interfaz_dovetail.scad>

module mi_nueva_pieza(param1=10, param2=20) {
    // Tu geometría acá
    cube([param1, param2, 5]);
    
    // Interfaz dovetail en la parte inferior (para conectar con capa2)
    translate([0, 0, -4])
        dovetail_male();
}

mi_nueva_pieza();
```

### 2. Agregar al catálogo

Editá `openscad/catalogo.json` y agregá tu pieza:

```json
{
  "id": "mi_nueva_pieza",
  "nombre": "Mi Nueva Pieza",
  "capa": 1,
  "archivo": "capa1/mi_nueva_pieza.scad",
  "descripcion": "Hace X cosa",
  "parametros": {
    "param1": { "default": 10, "min": 5, "max": 50, "unidad": "mm" },
    "param2": { "default": 20, "min": 10, "max": 100, "unidad": "mm" }
  }
}
```

### 3. Listo 🎉

La app la va a levantar automáticamente del catálogo.

---

## 🤖 Feature de IA — Cómo Funciona

El módulo de IA te permite generar piezas custom **a partir de una foto**:

```
┌──────────┐     ┌──────────────┐     ┌──────────────┐     ┌─────────┐
│  Foto 📷 │────▶│ API de Visión│────▶│ Parser .scad │────▶│ STL 🎯  │
└──────────┘     └──────────────┘     └──────────────┘     └─────────┘
```

**Flujo interno:**

1. Subís una imagen del componente que querés sostener
2. El backend la envía a una API de visión (configurable)
3. El prompt le pide: dimensiones estimadas, puntos de agarre sugeridos, y código OpenSCAD que use `dovetail_male()` como interfaz
4. Se parsea la respuesta y se ejecuta OpenSCAD para generar el STL
5. El STL se devuelve al frontend para preview/descarga

**Nota**: Necesitás una API key de visión configurada en `.env`. El sistema está diseñado para funcionar con cualquier API compatible (OpenAI Vision, Claude, etc.).

---

## 🗺️ Roadmap / TODOs

- [ ] 🧲 Más piezas capa 3: base magnética, ventosa, tornillo banco
- [ ] 🔄 Rótula para capa 2 (movimiento libre)
- [ ] 📏 Capa 1: holder para multímetro, soporte bobina soldadura
- [ ] 🖨️ Perfiles de impresora pre-cargados (Ender 3, Prusa i3, Bambu)
- [ ] 📦 Export directo a OctoPrint / PrusaSlicer
- [ ] 🎨 Preview STL real en el visor 3D (no solo wireframe)
- [ ] 🔐 Sistema de usuarios para guardar ensambles
- [ ] 🌐 Galería comunitaria de piezas
- [ ] 📱 PWA para usar desde el celular en el taller
- [ ] 🧪 Tests automatizados (backend + frontend)
- [ ] 🐳 Docker Compose para deploy fácil
- [ ] 📐 Interfaz alternativa: sistema de rieles T-slot

---

## 🤝 Contribuir

¿Tenés una pieza que te gustaría agregar? ¿Encontraste un bug?

1. Fork del repo
2. Creá una branch (`git checkout -b feature/mi-pieza`)
3. Commit (`git commit -m 'Agrego holder para Arduino Mega'`)
4. Push (`git push origin feature/mi-pieza`)
5. Abrí un Pull Request

---

## 📄 Licencia

MIT — Hacé lo que quieras con esto. Ver [LICENSE](LICENSE).

---

<p align="center">
  Hecho con 🛠️ por makers, para makers.<br>
  Si lo imprimiste, mandá foto. 📷
</p>
