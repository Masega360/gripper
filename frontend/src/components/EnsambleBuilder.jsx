import { useState, useEffect } from 'react'
import CapaSelector from './CapaSelector.jsx'
import Viewer3D from './Viewer3D.jsx'
import ParamEditor from './ParamEditor.jsx'
import ExportPanel from './ExportPanel.jsx'
import PresetsPanel from './PresetsPanel.jsx'
import { usePiezas, useApi } from '../hooks/useApi.js'

export default function EnsambleBuilder() {
  const { piezas, fetchPiezas, loading, error } = usePiezas()
  const api = useApi()
  const [selections, setSelections] = useState([null, null, null])
  const [paramValues, setParamValues] = useState({})
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState(null)
  const [activePanel, setActivePanel] = useState('params') // 'params' | 'export' | 'presets'

  useEffect(() => {
    fetchPiezas()
  }, [fetchPiezas])

  const handleSelect = (capa, pieza) => {
    setSelections(prev => {
      const next = [...prev]
      if (next[capa - 1] && (next[capa - 1].id === pieza.id || next[capa - 1].nombre === pieza.nombre)) {
        next[capa - 1] = null
      } else {
        next[capa - 1] = pieza
      }
      return next
    })
    setResult(null)
  }

  const handleParamChange = (piezaId, values) => {
    setParamValues(prev => ({ ...prev, [piezaId]: values }))
  }

  const handleGenerate = async () => {
    const piezasSeleccionadas = selections.filter(Boolean)
    if (piezasSeleccionadas.length === 0) return
    setGenerating(true)
    try {
      const payload = {
        piezas: selections.map((sel, i) => sel ? {
          capa: i + 1,
          id: sel.id,
          nombre: sel.nombre || sel.name,
          parametros: paramValues[sel.id] || paramValues[sel.nombre] || {},
        } : null).filter(Boolean)
      }
      const data = await api.post('/ensamble/generar', payload)
      setResult(data)
    } catch (err) {
      console.error('Error generando ensamble:', err)
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload = async () => {
    if (!result || !result.archivo) return
    try {
      await api.downloadFile(`/ensamble/download/${result.archivo}`, `ensamble_${Date.now()}.stl`)
    } catch (err) {
      console.error('Error descargando:', err)
    }
  }

  const handleLoadPreset = (preset) => {
    // Cargar selections del preset
    const newSelections = [null, null, null]
    preset.selections.forEach(sel => {
      const capaIndex = sel.capa - 1
      if (capaIndex >= 0 && capaIndex < 3) {
        // Buscar la pieza en el catálogo cargado
        const capaKey = `capa${sel.capa}`
        const catalogPieza = (piezas[capaKey] || []).find(p =>
          p.id === sel.id || p.nombre === sel.nombre
        )
        newSelections[capaIndex] = catalogPieza || sel
      }
    })
    setSelections(newSelections)

    // Cargar parámetros del preset
    if (preset.paramValues) {
      setParamValues(preset.paramValues)
    }
    setResult(null)
  }

  // Determinar qué pieza mostrar en el ParamEditor (la última seleccionada)
  const selectedPiezaForParams = selections.reduceRight((found, sel, i) => {
    if (found) return found
    if (sel) return { pieza: sel, capa: i + 1 }
    return null
  }, null)

  const piezasCount = selections.filter(Boolean).length

  return (
    <div>
      <h2 className="section-title">🔧 Armar Ensamble Modular</h2>
      {error && <div className="error-message">⚠️ {error}</div>}
      {api.error && <div className="error-message">⚠️ {api.error}</div>}

      <div className="ensamble-layout">
        <div className="ensamble-left">
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px' }}>
              <div className="loading-spinner" />
              <span style={{ marginLeft: '12px', color: 'var(--text-secondary)' }}>Cargando catálogo...</span>
            </div>
          ) : (
            <>
              <div className="capas-grid">
                <CapaSelector capa={1} piezas={piezas.capa1 || []} selected={selections[0]} onSelect={(p) => handleSelect(1, p)} />
                <CapaSelector capa={2} piezas={piezas.capa2 || []} selected={selections[1]} onSelect={(p) => handleSelect(2, p)} />
                <CapaSelector capa={3} piezas={piezas.capa3 || []} selected={selections[2]} onSelect={(p) => handleSelect(3, p)} />
              </div>

              {/* Panel de parámetros debajo de las capas */}
              {selectedPiezaForParams && (
                <div style={{ marginTop: '20px' }}>
                  <ParamEditor
                    pieza={selectedPiezaForParams.pieza}
                    capa={selectedPiezaForParams.capa}
                    onChange={(values) => handleParamChange(
                      selectedPiezaForParams.pieza.id || selectedPiezaForParams.pieza.nombre,
                      values
                    )}
                  />
                </div>
              )}
            </>
          )}
        </div>

        <div className="ensamble-right">
          <Viewer3D selections={selections} />

          {/* Resumen del ensamble */}
          <div className="ensamble-summary">
            <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>Resumen del Ensamble</div>
            {selections.map((sel, i) => (
              <div key={i} className="summary-row">
                <span style={{ color: `var(--capa${i + 1})` }}>Capa {i + 1}:</span>
                <span>{sel ? (sel.nombre || sel.name) : '— sin selección —'}</span>
              </div>
            ))}
          </div>

          {/* Botón generar */}
          <button className="btn-primary" onClick={handleGenerate} disabled={piezasCount === 0 || generating} style={{ width: '100%' }}>
            {generating ? '⏳ Generando...' : `⚡ Generar STL (${piezasCount}/3 piezas)`}
          </button>
          {result && (
            <>
              <div className="success-message">✅ Ensamble generado exitosamente</div>
              <button className="btn-secondary" onClick={handleDownload} style={{ width: '100%' }}>📥 Descargar STL</button>
            </>
          )}

          {/* Tabs de paneles secundarios */}
          <div style={panelStyles.tabBar}>
            <button
              style={{ ...panelStyles.tabBtn, ...(activePanel === 'params' ? panelStyles.tabActive : {}) }}
              onClick={() => setActivePanel('params')}
            >
              📦 Export
            </button>
            <button
              style={{ ...panelStyles.tabBtn, ...(activePanel === 'presets' ? panelStyles.tabActive : {}) }}
              onClick={() => setActivePanel('presets')}
            >
              💾 Presets
            </button>
          </div>

          {/* Panel activo */}
          {activePanel === 'params' && (
            <ExportPanel
              selections={selections}
              paramValues={paramValues}
            />
          )}
          {activePanel === 'presets' && (
            <PresetsPanel
              selections={selections}
              paramValues={paramValues}
              onLoadPreset={handleLoadPreset}
            />
          )}
        </div>
      </div>
    </div>
  )
}

const panelStyles = {
  tabBar: {
    display: 'flex',
    gap: '4px',
    background: 'var(--bg-primary)',
    padding: '4px',
    borderRadius: 'var(--radius-sm)',
  },
  tabBtn: {
    flex: 1,
    padding: '8px 12px',
    fontSize: '12px',
    fontWeight: 500,
    color: 'var(--text-secondary)',
    background: 'transparent',
    borderRadius: '6px',
    textAlign: 'center',
  },
  tabActive: {
    color: 'var(--text-primary)',
    background: 'var(--bg-card)',
  },
}
