import { useState, useRef } from 'react'
import { useApi } from '../hooks/useApi.js'

export default function IADesigner() {
  const api = useApi()
  const fileInputRef = useRef(null)
  const [image, setImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [description, setDescription] = useState('')
  const [generating, setGenerating] = useState(false)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])

  const handleImageSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImage(file)
    setResult(null)
    const reader = new FileReader()
    reader.onload = (ev) => setImagePreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      setImage(file)
      setResult(null)
      const reader = new FileReader()
      reader.onload = (ev) => setImagePreview(ev.target.result)
      reader.readAsDataURL(file)
    }
  }

  const handleGenerate = async () => {
    if (!image || !description.trim()) return
    setGenerating(true)
    try {
      const formData = new FormData()
      formData.append('imagen', image)
      formData.append('descripcion', description)
      const data = await api.post('/ia/disenar', formData)
      setResult(data)
      setHistory(prev => [{ description, timestamp: new Date().toLocaleTimeString(), result: data }, ...prev].slice(0, 5))
    } catch (err) {
      console.error('Error con IA:', err)
    } finally {
      setGenerating(false)
    }
  }

  const handleDownload = async () => {
    if (!result || !result.archivo) return
    try { await api.downloadFile(`/ia/download/${result.archivo}`, `adaptador_ia_${Date.now()}.stl`) }
    catch (err) { console.error('Error descargando:', err) }
  }

  const reset = () => {
    setImage(null)
    setImagePreview(null)
    setDescription('')
    setResult(null)
  }

  return (
    <div>
      <h2 className="section-title">🤖 Diseñar con IA</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '14px' }}>
        Subí una foto del objeto, describí qué adaptador necesitás, y la IA generará el modelo 3D.
      </p>
      {api.error && <div className="error-message">⚠️ {api.error}</div>}

      <div className="ia-layout">
        <div className="ia-left">
          {/* Image upload */}
          <div className="ia-upload-area" onDrop={handleDrop} onDragOver={(e) => e.preventDefault()} onClick={() => fileInputRef.current?.click()}>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} style={{ display: 'none' }} />
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '250px', borderRadius: '8px', objectFit: 'contain' }} />
            ) : (
              <div className="upload-placeholder">
                <span style={{ fontSize: '48px' }}>📷</span>
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Click o arrastrá una imagen aquí</span>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>JPG, PNG, WebP</span>
              </div>
            )}
          </div>

          {/* Description */}
          <div style={{ marginTop: '16px' }}>
            <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '8px' }}>
              Descripción del adaptador
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej: Necesito un soporte para este celular que se agarre al manubrio de la bici. Debe tener clip de liberación rápida..."
              rows={4}
              style={{ width: '100%', resize: 'vertical', minHeight: '100px' }}
            />
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
            <button className="btn-primary" onClick={handleGenerate} disabled={!image || !description.trim() || generating} style={{ flex: 1 }}>
              {generating ? '🧠 Procesando con IA...' : '🚀 Generar Adaptador'}
            </button>
            <button className="btn-secondary" onClick={reset}>🗑️ Limpiar</button>
          </div>
        </div>

        <div className="ia-right">
          {/* Result */}
          {result ? (
            <div className="ia-result-card">
              <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '12px', color: 'var(--capa3)' }}>✨ Resultado</div>
              {result.preview_url && <img src={result.preview_url} alt="Preview del modelo" style={{ width: '100%', borderRadius: '8px', marginBottom: '12px' }} />}
              {result.descripcion && <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>{result.descripcion}</p>}
              {result.dimensiones && (
                <div style={{ fontSize: '13px', background: 'var(--bg-secondary)', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>
                  📏 Dimensiones: {result.dimensiones.ancho}×{result.dimensiones.alto}×{result.dimensiones.profundo} mm
                </div>
              )}
              <button className="btn-primary" onClick={handleDownload} style={{ width: '100%' }}>📥 Descargar STL</button>
            </div>
          ) : (
            <div className="ia-empty-state">
              <span style={{ fontSize: '64px' }}>🧠</span>
              <span style={{ color: 'var(--text-secondary)' }}>El resultado aparecerá aquí</span>
            </div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div style={{ marginTop: '16px' }}>
              <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '8px', color: 'var(--text-secondary)' }}>Historial reciente</div>
              {history.map((item, i) => (
                <div key={i} className="history-item">
                  <span>{item.description.slice(0, 40)}...</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{item.timestamp}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
