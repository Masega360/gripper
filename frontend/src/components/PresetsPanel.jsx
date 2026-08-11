import { useState, useEffect } from 'react'

const STORAGE_KEY = 'gripper_presets'

// Presets de ejemplo pre-cargados
const DEFAULT_PRESETS = [
  {
    id: 'preset_soldadura',
    nombre: 'Setup Soldadura',
    descripcion: 'Morsa PCB + Soporte 90° + Clamp mesa — ideal para soldar',
    selections: [
      { id: 'morsa_pcb', nombre: 'Morsa para PCB', capa: 1 },
      { id: 'soporte_90', nombre: 'Soporte en L 90°', capa: 2 },
      { id: 'clamp_mesa', nombre: 'Clamp de Mesa', capa: 3 },
    ],
    paramValues: {
      morsa_pcb: { apertura: 60, mordaza_alto: 15, mordaza_grosor: 8, riel_largo: 120 },
      soporte_90: { brazo_vertical_largo: 80, brazo_horizontal_largo: 60, seccion_ancho: 25, seccion_espesor: 15, gusset_tamano: 20 },
      clamp_mesa: { espesor_mesa: 25, apertura_max: 35, garganta: 50, pared: 6 },
    },
    createdAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'preset_inspeccion',
    nombre: 'Inspección PCB',
    descripcion: 'PCB elevado para inspección visual por debajo',
    selections: [
      { id: 'morsa_pcb', nombre: 'Morsa para PCB', capa: 1 },
      { id: 'soporte_90', nombre: 'Soporte en L 90°', capa: 2 },
      { id: 'clamp_mesa', nombre: 'Clamp de Mesa', capa: 3 },
    ],
    paramValues: {
      morsa_pcb: { apertura: 80, mordaza_alto: 12, mordaza_grosor: 8, riel_largo: 140 },
      soporte_90: { brazo_vertical_largo: 120, brazo_horizontal_largo: 80, seccion_ancho: 30, seccion_espesor: 15, gusset_tamano: 25 },
      clamp_mesa: { espesor_mesa: 30, apertura_max: 40, garganta: 60, pared: 6 },
    },
    createdAt: '2024-01-02T00:00:00.000Z',
  },
  {
    id: 'preset_compacto',
    nombre: 'Setup Compacto',
    descripcion: 'Configuración mínima para mesas finas y PCBs pequeños',
    selections: [
      { id: 'morsa_pcb', nombre: 'Morsa para PCB', capa: 1 },
      { id: 'soporte_90', nombre: 'Soporte en L 90°', capa: 2 },
      { id: 'clamp_mesa', nombre: 'Clamp de Mesa', capa: 3 },
    ],
    paramValues: {
      morsa_pcb: { apertura: 30, mordaza_alto: 10, mordaza_grosor: 6, riel_largo: 80 },
      soporte_90: { brazo_vertical_largo: 50, brazo_horizontal_largo: 40, seccion_ancho: 20, seccion_espesor: 10, gusset_tamano: 15 },
      clamp_mesa: { espesor_mesa: 18, apertura_max: 25, garganta: 30, pared: 4 },
    },
    createdAt: '2024-01-03T00:00:00.000Z',
  },
]

function loadPresets() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (e) {
    console.warn('Error cargando presets:', e)
  }
  // Primera vez: retornar defaults
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PRESETS))
  return DEFAULT_PRESETS
}

function savePresets(presets) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(presets))
}

/**
 * PresetsPanel - Guardar, cargar y borrar presets de ensambles
 */
export default function PresetsPanel({ selections, paramValues, onLoadPreset }) {
  const [presets, setPresets] = useState([])
  const [showSaveForm, setShowSaveForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)

  useEffect(() => {
    setPresets(loadPresets())
  }, [])

  const selectedPiezas = (selections || [])
    .map((sel, i) => sel ? { ...sel, capa: i + 1 } : null)
    .filter(Boolean)

  const handleSave = () => {
    if (!newName.trim() || selectedPiezas.length === 0) return

    const preset = {
      id: `preset_${Date.now()}`,
      nombre: newName.trim(),
      descripcion: newDesc.trim(),
      selections: selectedPiezas.map(p => ({
        id: p.id,
        nombre: p.nombre || p.name,
        capa: p.capa,
      })),
      paramValues: paramValues || {},
      createdAt: new Date().toISOString(),
    }

    const updated = [preset, ...presets]
    setPresets(updated)
    savePresets(updated)
    setNewName('')
    setNewDesc('')
    setShowSaveForm(false)
  }

  const handleDelete = (presetId) => {
    const updated = presets.filter(p => p.id !== presetId)
    setPresets(updated)
    savePresets(updated)
    setConfirmDelete(null)
  }

  const handleLoad = (preset) => {
    if (onLoadPreset) {
      onLoadPreset(preset)
    }
  }

  const handleResetDefaults = () => {
    setPresets(DEFAULT_PRESETS)
    savePresets(DEFAULT_PRESETS)
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>💾 Presets de Ensamble</div>
          <div style={styles.subtitle}>{presets.length} preset(s) guardado(s)</div>
        </div>
        <button
          style={styles.saveToggleBtn}
          onClick={() => setShowSaveForm(!showSaveForm)}
          disabled={selectedPiezas.length === 0}
          title={selectedPiezas.length === 0 ? 'Seleccioná piezas primero' : 'Guardar preset'}
        >
          + Guardar
        </button>
      </div>

      {/* Formulario para guardar nuevo preset */}
      {showSaveForm && (
        <div style={styles.saveForm}>
          <input
            type="text"
            placeholder="Nombre del preset (ej: Setup soldadura)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            style={styles.input}
            autoFocus
            aria-label="Nombre del preset"
          />
          <input
            type="text"
            placeholder="Descripción (opcional)"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            style={styles.input}
            aria-label="Descripción del preset"
          />
          <div style={styles.saveFormInfo}>
            Guardará: {selectedPiezas.map(p => p.nombre || p.name).join(' + ')}
          </div>
          <div style={styles.saveFormActions}>
            <button style={styles.cancelBtn} onClick={() => setShowSaveForm(false)}>
              Cancelar
            </button>
            <button
              style={styles.confirmSaveBtn}
              onClick={handleSave}
              disabled={!newName.trim()}
            >
              💾 Guardar Preset
            </button>
          </div>
        </div>
      )}

      {/* Lista de presets */}
      <div style={styles.presetList}>
        {presets.length === 0 ? (
          <div style={styles.empty}>
            <p>No hay presets guardados</p>
            <button style={styles.linkBtn} onClick={handleResetDefaults}>
              Cargar presets de ejemplo
            </button>
          </div>
        ) : (
          presets.map(preset => (
            <div key={preset.id} style={styles.presetCard}>
              <div style={styles.presetInfo}>
                <div style={styles.presetName}>{preset.nombre}</div>
                {preset.descripcion && (
                  <div style={styles.presetDesc}>{preset.descripcion}</div>
                )}
                <div style={styles.presetPiezas}>
                  {preset.selections.map((sel, i) => (
                    <span key={i} style={{ ...styles.presetPiezaTag, color: `var(--capa${sel.capa})` }}>
                      C{sel.capa}: {sel.nombre}
                    </span>
                  ))}
                </div>
              </div>
              <div style={styles.presetActions}>
                <button
                  style={styles.loadBtn}
                  onClick={() => handleLoad(preset)}
                  title="Cargar este preset"
                >
                  ▶ Cargar
                </button>
                {confirmDelete === preset.id ? (
                  <div style={styles.confirmRow}>
                    <button style={styles.confirmYes} onClick={() => handleDelete(preset.id)}>Sí</button>
                    <button style={styles.confirmNo} onClick={() => setConfirmDelete(null)}>No</button>
                  </div>
                ) : (
                  <button
                    style={styles.deleteBtn}
                    onClick={() => setConfirmDelete(preset.id)}
                    title="Eliminar preset"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

const styles = {
  container: {
    background: 'var(--bg-secondary)',
    borderRadius: 'var(--radius)',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: '10px',
    borderBottom: '1px solid var(--border)',
  },
  title: {
    fontSize: '14px',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  subtitle: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    marginTop: '2px',
  },
  saveToggleBtn: {
    fontSize: '12px',
    padding: '6px 12px',
    background: 'var(--accent)',
    color: 'white',
    borderRadius: '6px',
    fontWeight: 600,
  },
  saveForm: {
    background: 'var(--bg-card)',
    borderRadius: 'var(--radius-sm)',
    padding: '14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    border: '1px solid var(--accent)',
  },
  input: {
    width: '100%',
    padding: '8px 12px',
    fontSize: '13px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    color: 'var(--text-primary)',
    borderRadius: '6px',
  },
  saveFormInfo: {
    fontSize: '11px',
    color: 'var(--text-secondary)',
    fontStyle: 'italic',
  },
  saveFormActions: {
    display: 'flex',
    gap: '8px',
    justifyContent: 'flex-end',
  },
  cancelBtn: {
    fontSize: '12px',
    padding: '6px 12px',
    background: 'var(--bg-secondary)',
    color: 'var(--text-secondary)',
    borderRadius: '6px',
    border: '1px solid var(--border)',
  },
  confirmSaveBtn: {
    fontSize: '12px',
    padding: '6px 14px',
    background: 'var(--accent)',
    color: 'white',
    borderRadius: '6px',
    fontWeight: 600,
  },
  presetList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    maxHeight: '350px',
    overflowY: 'auto',
    paddingRight: '4px',
  },
  presetCard: {
    background: 'var(--bg-card)',
    borderRadius: 'var(--radius-sm)',
    padding: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '10px',
  },
  presetInfo: {
    flex: 1,
    minWidth: 0,
  },
  presetName: {
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  presetDesc: {
    fontSize: '11px',
    color: 'var(--text-secondary)',
    marginTop: '2px',
  },
  presetPiezas: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
    marginTop: '6px',
  },
  presetPiezaTag: {
    fontSize: '10px',
    background: 'var(--bg-secondary)',
    padding: '2px 6px',
    borderRadius: '4px',
  },
  presetActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  loadBtn: {
    fontSize: '11px',
    padding: '4px 10px',
    background: 'var(--accent)',
    color: 'white',
    borderRadius: '4px',
    fontWeight: 600,
  },
  deleteBtn: {
    fontSize: '14px',
    background: 'none',
    color: 'var(--text-secondary)',
    padding: '4px 6px',
    borderRadius: '4px',
  },
  confirmRow: {
    display: 'flex',
    gap: '4px',
  },
  confirmYes: {
    fontSize: '11px',
    padding: '2px 8px',
    background: 'var(--danger)',
    color: 'white',
    borderRadius: '4px',
  },
  confirmNo: {
    fontSize: '11px',
    padding: '2px 8px',
    background: 'var(--bg-secondary)',
    color: 'var(--text-secondary)',
    borderRadius: '4px',
    border: '1px solid var(--border)',
  },
  empty: {
    textAlign: 'center',
    padding: '20px',
    color: 'var(--text-secondary)',
    fontSize: '13px',
  },
  linkBtn: {
    fontSize: '12px',
    color: 'var(--accent)',
    background: 'none',
    textDecoration: 'underline',
    marginTop: '8px',
  },
}
