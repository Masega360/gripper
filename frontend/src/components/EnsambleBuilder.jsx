import { useState, useEffect } from 'react'
import CapaSelector from './CapaSelector.jsx'
import Viewer3D from './Viewer3D.jsx'
import { usePiezas, useApi } from '../hooks/useApi.js'

export default function EnsambleBuilder() {
  const { piezas, fetchPiezas, loading, error } = usePiezas()
  const api = useApi()
  const [selections, setSelections] = useState([null, null, null])
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState(null)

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
          parametros: sel.parametros || [],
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
            <div className="capas-grid">
              <CapaSelector capa={1} piezas={piezas.capa1 || []} selected={selections[0]} onSelect={(p) => handleSelect(1, p)} />
              <CapaSelector capa={2} piezas={piezas.capa2 || []} selected={selections[1]} onSelect={(p) => handleSelect(2, p)} />
              <CapaSelector capa={3} piezas={piezas.capa3 || []} selected={selections[2]} onSelect={(p) => handleSelect(3, p)} />
            </div>
          )}
        </div>

        <div className="ensamble-right">
          <Viewer3D selections={selections} />
          <div className="ensamble-summary">
            <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>Resumen del Ensamble</div>
            {selections.map((sel, i) => (
              <div key={i} className="summary-row">
                <span style={{ color: `var(--capa${i + 1})` }}>Capa {i + 1}:</span>
                <span>{sel ? (sel.nombre || sel.name) : '— sin selección —'}</span>
              </div>
            ))}
          </div>
          <button className="btn-primary" onClick={handleGenerate} disabled={piezasCount === 0 || generating} style={{ width: '100%' }}>
            {generating ? '⏳ Generando...' : `⚡ Generar STL (${piezasCount}/3 piezas)`}
          </button>
          {result && (
            <>
              <div className="success-message">✅ Ensamble generado exitosamente</div>
              <button className="btn-secondary" onClick={handleDownload} style={{ width: '100%' }}>📥 Descargar STL</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
