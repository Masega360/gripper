import { useState, useEffect, useRef } from 'react'
import { usePiezas, useApi } from '../hooks/useApi.js'
import PiezaCard from './PiezaCard.jsx'

const CAMA_PRESETS = [
  { name: 'Ender 3', width: 220, depth: 220 },
  { name: 'Prusa MK3S', width: 256, depth: 256 },
  { name: 'Bambu Lab P1P', width: 256, depth: 256 },
  { name: 'Grande 350', width: 350, depth: 350 },
  { name: 'Personalizado', width: 200, depth: 200 },
]

export default function CamaGenerator() {
  const { piezas, fetchPiezas, loading } = usePiezas()
  const api = useApi()
  const [selectedPiezas, setSelectedPiezas] = useState([])
  const [camaConfig, setCamaConfig] = useState({ preset: 'Ender 3', width: 220, depth: 220, margin: 5, copies: 1 })
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState(null)
  const canvasRef = useRef(null)

  useEffect(() => { fetchPiezas() }, [fetchPiezas])

  // Dibujar preview 2D cuando cambian las selecciones o el resultado
  useEffect(() => {
    drawPreview()
  }, [selectedPiezas, result, camaConfig])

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
        piezas: selectedPiezas.map(p => ({ id: p.id, nombre: p.nombre || p.name, capa: p._capa, params: p.parametros ? Object.fromEntries(p.parametros.map(param => [param.nombre, param.default])) : {} })),
        cama: { width: camaConfig.width, depth: camaConfig.depth, margin: camaConfig.margin, copies: camaConfig.copies }
      }
      const data = await api.post('/cama/generar', payload)
      setResult(data)
    } catch (err) { console.error('Error generando cama:', err) }
    finally { setGenerating(false) }
  }

  const handleDownload = async () => {
    if (!result) return
    try {
      const url = result.stl_url || `/cama/download/${result.archivo}`
      await api.downloadFile(url, `cama_${Date.now()}.stl`)
    }
    catch (err) { console.error('Error descargando:', err) }
  }

  const drawPreview = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const canvasW = canvas.width
    const canvasH = canvas.height

    // Clear
    ctx.fillStyle = '#1a1a24'
    ctx.fillRect(0, 0, canvasW, canvasH)

    const bedW = camaConfig.width
    const bedH = camaConfig.depth
    const scale = Math.min((canvasW - 20) / bedW, (canvasH - 20) / bedH)
    const offsetX = (canvasW - bedW * scale) / 2
    const offsetY = (canvasH - bedH * scale) / 2

    // Dibujar borde de la cama
    ctx.strokeStyle = '#333344'
    ctx.lineWidth = 2
    ctx.setLineDash([4, 4])
    ctx.strokeRect(offsetX, offsetY, bedW * scale, bedH * scale)
    ctx.setLineDash([])

    // Label de dimensión
    ctx.fillStyle = '#9999aa'
    ctx.font = '10px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`${bedW} × ${bedH} mm`, canvasW / 2, canvasH - 4)

    // Si hay resultado con layout, dibujar las piezas posicionadas
    if (result && result.layout && result.layout.length > 0) {
      const items = result.layout[0]?.items || result.layout
      const capaColors = ['#4a9eff', '#4ae88a', '#ff8c4a']

      items.forEach((item, i) => {
        const x = offsetX + item.x * scale
        const y = offsetY + item.y * scale
        const w = (item.width || 40) * scale
        const h = (item.height || 40) * scale

        // Color basado en la pieza
        const color = capaColors[i % 3]
        ctx.fillStyle = color + '33'
        ctx.fillRect(x, y, w, h)
        ctx.strokeStyle = color
        ctx.lineWidth = 1.5
        ctx.strokeRect(x, y, w, h)

        // Nombre de la pieza
        ctx.fillStyle = color
        ctx.font = '9px Inter, sans-serif'
        ctx.textAlign = 'center'
        const label = (item.id || '').substring(0, 8)
        if (w > 30 && h > 14) {
          ctx.fillText(label, x + w / 2, y + h / 2 + 3)
        }

        // Indicador de rotación
        if (item.rotated) {
          ctx.fillStyle = '#ffdd57'
          ctx.font = '8px Inter, sans-serif'
          ctx.fillText('↻', x + 6, y + 10)
        }
      })
    } else if (selectedPiezas.length > 0) {
      // Preview estimada sin resultado aún
      const margin = camaConfig.margin
      let px = margin
      let py = margin
      let rowH = 0
      const capaColors = ['#4a9eff', '#4ae88a', '#ff8c4a']

      selectedPiezas.forEach((pieza, i) => {
        const pw = 40
        const ph = 40
        if (px + pw + margin > bedW) {
          px = margin
          py += rowH + margin
          rowH = 0
        }

        const x = offsetX + px * scale
        const y = offsetY + py * scale
        const w = pw * scale
        const h = ph * scale
        const color = capaColors[(pieza._capa || 1) - 1] || capaColors[0]

        ctx.fillStyle = color + '22'
        ctx.fillRect(x, y, w, h)
        ctx.strokeStyle = color + '66'
        ctx.lineWidth = 1
        ctx.setLineDash([2, 2])
        ctx.strokeRect(x, y, w, h)
        ctx.setLineDash([])

        px += pw + margin
        rowH = Math.max(rowH, ph)
      })
    }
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
            <div style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>⚙️ Configuración de Cama</div>
            <div className="field"><label>Impresora</label>
              <select value={camaConfig.preset} onChange={(e) => handlePresetChange(e.target.value)}>
                {CAMA_PRESETS.map(p => <option key={p.name} value={p.name}>{p.name} ({p.width}×{p.depth}mm)</option>)}
              </select>
            </div>
            <div className="field-row">
              <div className="field"><label>Ancho (mm)</label><input type="number" value={camaConfig.width} onChange={(e) => setCamaConfig(prev => ({ ...prev, width: +e.target.value }))} /></div>
              <div className="field"><label>Profundidad (mm)</label><input type="number" value={camaConfig.depth} onChange={(e) => setCamaConfig(prev => ({ ...prev, depth: +e.target.value }))} /></div>
            </div>
            <div className="field-row">
              <div className="field"><label>Separación (mm)</label><input type="number" value={camaConfig.margin} min={1} max={20} onChange={(e) => setCamaConfig(prev => ({ ...prev, margin: +e.target.value }))} /></div>
              <div className="field"><label>Copias</label><input type="number" value={camaConfig.copies} min={1} max={20} onChange={(e) => setCamaConfig(prev => ({ ...prev, copies: +e.target.value }))} /></div>
            </div>
          </div>

          {/* Vista previa 2D top-down */}
          <div style={previewStyles.container}>
            <div style={previewStyles.header}>
              <span>📐 Vista previa top-down</span>
              <span style={previewStyles.size}>{camaConfig.width}×{camaConfig.depth}mm</span>
            </div>
            <canvas
              ref={canvasRef}
              width={340}
              height={240}
              style={previewStyles.canvas}
              aria-label="Vista previa de la distribución de piezas en la cama"
            />
            {result && result.total_camas > 1 && (
              <div style={previewStyles.multiBed}>
                ⚠️ Se necesitan <strong>{result.total_camas} camas</strong> para todas las piezas
              </div>
            )}
            {result && result.overflow > 0 && (
              <div style={previewStyles.overflow}>
                ❌ {result.overflow} pieza(s) no caben en ninguna orientación
              </div>
            )}
          </div>

          <div className="selected-summary">
            <div style={{ fontWeight: 600, marginBottom: '10px' }}>📋 Seleccionadas ({selectedPiezas.length})</div>
            {selectedPiezas.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'center' }}>Click en piezas para agregar</p>
            ) : selectedPiezas.map(p => (
              <div key={p.id || p.nombre} className="selected-item">
                <span>{p.nombre || p.name}</span>
                <button onClick={() => togglePieza(p)} style={{ background: 'none', color: 'var(--danger)', fontSize: '16px', border: 'none', cursor: 'pointer' }}>×</button>
              </div>
            ))}
          </div>
          <button className="btn-primary" onClick={handleGenerate} disabled={selectedPiezas.length === 0 || generating} style={{ width: '100%' }}>
            {generating ? '⏳ Generando...' : '🖨️ Generar Cama STL'}
          </button>
          {result && (
            <>
              <div className="success-message">
                ✅ Cama generada — {result.piezas_colocadas || selectedPiezas.length} pieza(s) en {result.total_camas || 1} cama(s)
              </div>
              <button className="btn-secondary" onClick={handleDownload} style={{ width: '100%' }}>📥 Descargar STL</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

const previewStyles = {
  container: {
    background: 'var(--bg-secondary)',
    borderRadius: 'var(--radius)',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '13px',
    color: 'var(--text-secondary)',
  },
  size: {
    fontSize: '11px',
    background: 'var(--bg-card)',
    padding: '2px 8px',
    borderRadius: '4px',
  },
  canvas: {
    width: '100%',
    height: '240px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border)',
  },
  multiBed: {
    fontSize: '12px',
    color: '#ffdd57',
    background: 'rgba(255, 221, 87, 0.1)',
    padding: '8px 12px',
    borderRadius: '6px',
    textAlign: 'center',
  },
  overflow: {
    fontSize: '12px',
    color: 'var(--danger)',
    background: 'rgba(255, 74, 106, 0.1)',
    padding: '8px 12px',
    borderRadius: '6px',
    textAlign: 'center',
  },
}
