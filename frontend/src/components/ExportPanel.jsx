import { useState } from 'react'
import { useApi } from '../hooks/useApi.js'

/**
 * ExportPanel - Panel de exportación individual y completa
 * Descarga STL por pieza, ensamble completo, o cama de impresión
 */
export default function ExportPanel({ selections, paramValues, camaConfig }) {
  const api = useApi()
  const [progress, setProgress] = useState({})
  const [errors, setErrors] = useState({})

  const selectedPiezas = selections
    .map((sel, i) => sel ? { ...sel, capa: i + 1 } : null)
    .filter(Boolean)

  const setTaskProgress = (taskId, value) => {
    setProgress(prev => ({ ...prev, [taskId]: value }))
  }

  const setTaskError = (taskId, msg) => {
    setErrors(prev => ({ ...prev, [taskId]: msg }))
  }

  const clearError = (taskId) => {
    setErrors(prev => {
      const next = { ...prev }
      delete next[taskId]
      return next
    })
  }

  const handleExportPieza = async (pieza) => {
    const taskId = `pieza_${pieza.id || pieza.nombre}`
    clearError(taskId)
    setTaskProgress(taskId, 10)

    try {
      setTaskProgress(taskId, 30)
      const params = paramValues?.[pieza.id] || paramValues?.[pieza.nombre] || {}
      const payload = {
        id: pieza.id,
        nombre: pieza.nombre || pieza.name,
        capa: pieza.capa,
        parametros: params,
      }

      setTaskProgress(taskId, 50)
      const data = await api.post(`/export/${pieza.id || pieza.nombre}`, payload)
      setTaskProgress(taskId, 80)

      if (data && data.stl_url) {
        await api.downloadFile(data.stl_url, `${pieza.id || pieza.nombre}.stl`)
      }
      setTaskProgress(taskId, 100)
      setTimeout(() => setTaskProgress(taskId, 0), 2000)
    } catch (err) {
      setTaskError(taskId, err.message || 'Error al exportar')
      setTaskProgress(taskId, 0)
    }
  }

  const handleExportEnsamble = async () => {
    const taskId = 'ensamble'
    clearError(taskId)
    setTaskProgress(taskId, 10)

    try {
      setTaskProgress(taskId, 30)
      const payload = {
        piezas: selectedPiezas.map(p => ({
          capa: p.capa,
          id: p.id,
          nombre: p.nombre || p.name,
          parametros: paramValues?.[p.id] || paramValues?.[p.nombre] || {},
        }))
      }

      setTaskProgress(taskId, 50)
      const data = await api.post('/ensamble/generar', payload)
      setTaskProgress(taskId, 80)

      if (data && (data.stl_url || data.archivo)) {
        const url = data.stl_url || `/output/${data.archivo}`
        await api.downloadFile(url, `ensamble_${Date.now()}.stl`)
      }
      setTaskProgress(taskId, 100)
      setTimeout(() => setTaskProgress(taskId, 0), 2000)
    } catch (err) {
      setTaskError(taskId, err.message || 'Error al exportar ensamble')
      setTaskProgress(taskId, 0)
    }
  }

  const handleExportCama = async () => {
    const taskId = 'cama'
    clearError(taskId)
    setTaskProgress(taskId, 10)

    try {
      setTaskProgress(taskId, 30)
      const config = camaConfig || { width: 220, depth: 220, margin: 5 }
      const payload = {
        piezas: selectedPiezas.map(p => ({
          id: p.id,
          nombre: p.nombre || p.name,
          capa: p.capa,
          params: paramValues?.[p.id] || paramValues?.[p.nombre] || {},
        })),
        cama: { width: config.width, depth: config.depth, margin: config.margin },
      }

      setTaskProgress(taskId, 50)
      const data = await api.post('/cama/generar', payload)
      setTaskProgress(taskId, 80)

      if (data && (data.stl_url || data.archivo)) {
        const url = data.stl_url || `/output/${data.archivo}`
        await api.downloadFile(url, `cama_${Date.now()}.stl`)
      }
      setTaskProgress(taskId, 100)
      setTimeout(() => setTaskProgress(taskId, 0), 2000)
    } catch (err) {
      setTaskError(taskId, err.message || 'Error al exportar cama')
      setTaskProgress(taskId, 0)
    }
  }

  const ProgressBar = ({ taskId }) => {
    const value = progress[taskId] || 0
    if (value === 0) return null
    return (
      <div style={styles.progressContainer}>
        <div style={{ ...styles.progressBar, width: `${value}%` }} />
      </div>
    )
  }

  const ErrorMsg = ({ taskId }) => {
    const msg = errors[taskId]
    if (!msg) return null
    return <div style={styles.errorMsg}>⚠️ {msg}</div>
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>📦 Exportar STL</div>
        <div style={styles.subtitle}>{selectedPiezas.length} pieza(s) seleccionada(s)</div>
      </div>

      {selectedPiezas.length === 0 ? (
        <div style={styles.empty}>
          Seleccioná piezas para habilitar la exportación
        </div>
      ) : (
        <div style={styles.content}>
          {/* Export individual por pieza */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Piezas individuales</div>
            {selectedPiezas.map(pieza => {
              const taskId = `pieza_${pieza.id || pieza.nombre}`
              const isExporting = (progress[taskId] || 0) > 0 && (progress[taskId] || 0) < 100
              return (
                <div key={pieza.id || pieza.nombre} style={styles.pieceRow}>
                  <div style={styles.pieceName}>
                    <span style={{ color: `var(--capa${pieza.capa})`, fontSize: '10px' }}>●</span>
                    {pieza.nombre || pieza.name}
                  </div>
                  <button
                    style={styles.downloadBtn}
                    onClick={() => handleExportPieza(pieza)}
                    disabled={isExporting}
                    aria-label={`Descargar ${pieza.nombre || pieza.name}`}
                  >
                    {isExporting ? '⏳' : '📥'}
                  </button>
                  <ProgressBar taskId={taskId} />
                  <ErrorMsg taskId={taskId} />
                </div>
              )
            })}
          </div>

          {/* Export ensamble completo */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Ensamble completo</div>
            <button
              style={styles.exportBtn}
              onClick={handleExportEnsamble}
              disabled={(progress.ensamble || 0) > 0 && (progress.ensamble || 0) < 100}
            >
              {(progress.ensamble || 0) > 0 && (progress.ensamble || 0) < 100 ? '⏳ Generando...' : '⚡ Descargar Ensamble STL'}
            </button>
            <ProgressBar taskId="ensamble" />
            <ErrorMsg taskId="ensamble" />
          </div>

          {/* Export cama de impresión */}
          <div style={styles.section}>
            <div style={styles.sectionTitle}>Cama de impresión</div>
            <button
              style={{ ...styles.exportBtn, background: 'var(--bg-card)', border: '1px solid var(--border)' }}
              onClick={handleExportCama}
              disabled={(progress.cama || 0) > 0 && (progress.cama || 0) < 100}
            >
              {(progress.cama || 0) > 0 && (progress.cama || 0) < 100 ? '⏳ Generando...' : '🖨️ Descargar Cama STL'}
            </button>
            <ProgressBar taskId="cama" />
            <ErrorMsg taskId="cama" />
          </div>
        </div>
      )}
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
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  sectionTitle: {
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  pieceRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: 'var(--bg-card)',
    padding: '8px 12px',
    borderRadius: '6px',
    flexWrap: 'wrap',
  },
  pieceName: {
    flex: 1,
    fontSize: '13px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  downloadBtn: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: '6px',
    padding: '6px 10px',
    fontSize: '14px',
    color: 'var(--text-primary)',
  },
  exportBtn: {
    background: 'var(--accent)',
    color: 'white',
    padding: '10px 16px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '13px',
    fontWeight: 600,
    width: '100%',
  },
  progressContainer: {
    width: '100%',
    height: '4px',
    background: 'var(--bg-primary)',
    borderRadius: '2px',
    overflow: 'hidden',
    marginTop: '4px',
  },
  progressBar: {
    height: '100%',
    background: 'var(--accent)',
    borderRadius: '2px',
    transition: 'width 0.3s ease',
  },
  errorMsg: {
    width: '100%',
    fontSize: '11px',
    color: 'var(--danger)',
    marginTop: '4px',
  },
  empty: {
    textAlign: 'center',
    color: 'var(--text-secondary)',
    fontSize: '13px',
    padding: '20px',
  },
}
