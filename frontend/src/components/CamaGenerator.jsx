import { useState, useEffect } from 'react'
import { usePiezas, useApi } from '../hooks/useApi.js'
import PiezaCard from './PiezaCard.jsx'

const CAMA_PRESETS = [
  { name: 'Ender 3', width: 220, depth: 220 },
  { name: 'Prusa MK3S', width: 250, depth: 210 },
  { name: 'Bambu Lab P1P', width: 256, depth: 256 },
  { name: 'Personalizado', width: 200, depth: 200 },
]

export default function CamaGenerator() {
  const { piezas, fetchPiezas, loading } = usePiezas()
  const api = useApi()
  const [selectedPiezas, setSelectedPiezas] = useState([])
  const [camaConfig, setCamaConfig] = useState({ preset: 'Ender 3', width: 220, depth: 220, margin: 5, copies: 1 })
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState(null)

  useEffect(() => { fetchPiezas() }, [fetchPiezas])

  const allPiezas = [
    ...(piezas.capa1 || []).map(p => ({ ...p, _capa: 1 })),
    ...(piezas.capa2 || []).map(p => ({ ...p, _capa: 2 })),
    ...(piezas.capa3 || []).map(p => ({ ...p, _capa: 3 })),
  ]

  const handlePresetChange = (presetName) => {
    const preset = CAMA_PRESETS.find(p => p.name === presetName)
    if (preset) setCamaConfig(prev => ({ ...prev, preset: presetName, width: preset.width, depth: preset.depth }))
  }

  const togglePieza = (pieza) => {
    const id = pieza.id || pieza.nombre || pieza.name
    setSelectedPiezas(prev => {
      const exists = prev.find(p => (p.id || p.nombre || p.name) === id)
      if (exists) return prev.filter(p => (p.id || p.nombre || p.name) !== id)
      return [...prev, pieza]
    })
    setResult(null)
  }

  const isSelected = (pieza) => {
    const id = pieza.id || pieza.nombre || pieza.name
    return selectedPiezas.some(p => (p.id || p.nombre || p.name) === id)
  }

  const handleGenerate = async () => {
    if (selectedPiezas.length === 0) return
    setGenerating(true)
    try {
      const payload = {
        piezas: selectedPiezas.map(p => ({ id: p.id, nombre: p.nombre || p.name, capa: p._capa })),
        cama: { width: camaConfig.width, depth: camaConfig.depth, margin: camaConfig.margin, copies: camaConfig.copies }
      }
      const data = await api.post('/cama/generar', payload)
      setResult(data)
    } catch (err) { console.error('Error generando cama:', err) }
    finally { setGenerating(false) }
  }

  const handleDownload = async () => {
    if (!result || !result.archivo) return
    try { await api.downloadFile(`/cama/download/${result.archivo}`, `cama_${Date.now()}.stl`) }
    catch (err) { console.error('Error descargando:', err) }
  }

  return (
    <div>
      <h2 className="section-title">🖨️ Generar Cama de Impresión</h2>
      {api.error && <div className="error-message">⚠️ {api.error}</div>}
      <div className="cama-layout">
        <div className="cama-left">
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            Seleccioná las piezas que querés incluir en la cama:
          </p>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center' }}><div className="loading-spinner" /></div>
          ) : (
            [1, 2, 3].map(capa => {
              const capaPiezas = allPiezas.filter(p => p._capa === capa)
              if (capaPiezas.length === 0) return null
              return (
                <div key={capa} style={{ marginBottom: '20px' }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: `var(--capa${capa})`, marginBottom: '10px' }}>● Capa {capa}</div>
                  <div className="cama-pieces-grid">
                    {capaPiezas.map(pieza => (
                      <PiezaCard key={pieza.id || pieza.nombre} pieza={pieza} capa={capa} selected={isSelected(pieza)} onClick={togglePieza} compact />
                    ))}
                  </div>
                </div>
              )
            })
          )}
        </div>
        <div className="cama-right">
          <div className="config-card">
            <div style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>⚙️ Configuración</div>
            <div className="field"><label>Impresora</label>
              <select value={camaConfig.preset} onChange={(e) => handlePresetChange(e.target.value)}>
                {CAMA_PRESETS.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
              </select>
            </div>
            <div className="field-row">
              <div className="field"><label>Ancho (mm)</label><input type="number" value={camaConfig.width} onChange={(e) => setCamaConfig(prev => ({ ...prev, width: +e.target.value }))} /></div>
              <div className="field"><label>Profundidad (mm)</label><input type="number" value={camaConfig.depth} onChange={(e) => setCamaConfig(prev => ({ ...prev, depth: +e.target.value }))} /></div>
            </div>
            <div className="field-row">
              <div className="field"><label>Margen (mm)</label><input type="number" value={camaConfig.margin} onChange={(e) => setCamaConfig(prev => ({ ...prev, margin: +e.target.value }))} /></div>
              <div className="field"><label>Copias</label><input type="number" value={camaConfig.copies} min={1} max={20} onChange={(e) => setCamaConfig(prev => ({ ...prev, copies: +e.target.value }))} /></div>
            </div>
            <div className="bed-preview"><div>📐 {camaConfig.width} × {camaConfig.depth} mm<br />{selectedPiezas.length} pieza(s)</div></div>
          </div>
          <div className="selected-summary">
            <div style={{ fontWeight: 600, marginBottom: '10px' }}>📋 Seleccionadas ({selectedPiezas.length})</div>
            {selectedPiezas.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'center' }}>Click en piezas para agregar</p>
            ) : selectedPiezas.map(p => (
              <div key={p.id || p.nombre} className="selected-item">
                <span>{p.nombre || p.name}</span>
                <button onClick={() => togglePieza(p)} style={{ background: 'none', color: 'var(--danger)', fontSize: '16px' }}>×</button>
              </div>
            ))}
          </div>
          <button className="btn-primary" onClick={handleGenerate} disabled={selectedPiezas.length === 0 || generating} style={{ width: '100%' }}>
            {generating ? '⏳ Generando...' : '🖨️ Generar Cama STL'}
          </button>
          {result && (
            <>
              <div className="success-message">✅ Cama generada con {result.piezas_colocadas || selectedPiezas.length} pieza(s)</div>
              <button className="btn-secondary" onClick={handleDownload} style={{ width: '100%' }}>📥 Descargar STL</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
