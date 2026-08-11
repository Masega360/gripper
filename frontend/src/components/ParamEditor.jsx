import { useState, useEffect } from 'react'

/**
 * ParamEditor - Editor de parámetros por pieza
 * Muestra sliders/inputs editables para los parámetros del catálogo
 */
export default function ParamEditor({ pieza, capa, onChange }) {
  const [values, setValues] = useState({})

  useEffect(() => {
    if (!pieza || !pieza.parametros) {
      setValues({})
      return
    }
    // Inicializar con defaults del catálogo
    const defaults = {}
    pieza.parametros.forEach(param => {
      defaults[param.nombre] = param.valor !== undefined ? param.valor : param.default
    })
    setValues(defaults)
  }, [pieza?.id])

  useEffect(() => {
    if (onChange && Object.keys(values).length > 0) {
      onChange(values)
    }
  }, [values])

  if (!pieza || !pieza.parametros || pieza.parametros.length === 0) {
    return (
      <div style={styles.empty}>
        <span style={{ fontSize: '24px' }}>📐</span>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
          Seleccioná una pieza para editar sus parámetros
        </p>
      </div>
    )
  }

  const handleChange = (nombre, value) => {
    setValues(prev => ({ ...prev, [nombre]: value }))
  }

  const handleReset = (param) => {
    handleChange(param.nombre, param.default)
  }

  const handleResetAll = () => {
    const defaults = {}
    pieza.parametros.forEach(param => {
      defaults[param.nombre] = param.default
    })
    setValues(defaults)
  }

  const capaColor = `var(--capa${capa})`

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={{ ...styles.title, color: capaColor }}>
            ⚙️ Parámetros: {pieza.nombre || pieza.name}
          </div>
          <div style={styles.subtitle}>Capa {capa} — {pieza.parametros.length} parámetros</div>
        </div>
        <button
          style={styles.resetAllBtn}
          onClick={handleResetAll}
          title="Restaurar todos los valores por defecto"
        >
          ↺ Reset
        </button>
      </div>

      <div style={styles.paramsList}>
        {pieza.parametros.map(param => {
          const currentValue = values[param.nombre] !== undefined ? values[param.nombre] : param.default
          const isNumeric = param.min !== undefined && param.max !== undefined
          const isModified = currentValue !== param.default

          return (
            <div key={param.nombre} style={styles.paramItem}>
              <div style={styles.paramHeader}>
                <label style={styles.paramLabel}>
                  {param.nombre}
                  {param.unidad && <span style={styles.unit}> ({param.unidad})</span>}
                </label>
                <div style={styles.paramValueDisplay}>
                  <span style={{ ...styles.currentValue, color: isModified ? capaColor : 'var(--text-secondary)' }}>
                    {currentValue}
                  </span>
                  {isModified && (
                    <button
                      style={styles.resetBtn}
                      onClick={() => handleReset(param)}
                      title={`Default: ${param.default}`}
                    >
                      ↺
                    </button>
                  )}
                </div>
              </div>

              {param.descripcion && (
                <div style={styles.paramDesc}>{param.descripcion}</div>
              )}

              {isNumeric ? (
                <div style={styles.sliderRow}>
                  <span style={styles.rangeLabel}>{param.min}</span>
                  <input
                    type="range"
                    min={param.min}
                    max={param.max}
                    step={param.step || (param.max - param.min > 10 ? 1 : 0.1)}
                    value={currentValue}
                    onChange={(e) => handleChange(param.nombre, parseFloat(e.target.value))}
                    style={styles.slider}
                    aria-label={`${param.nombre} slider`}
                  />
                  <span style={styles.rangeLabel}>{param.max}</span>
                  <input
                    type="number"
                    min={param.min}
                    max={param.max}
                    step={param.step || 1}
                    value={currentValue}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value)
                      if (!isNaN(v) && v >= param.min && v <= param.max) {
                        handleChange(param.nombre, v)
                      }
                    }}
                    style={styles.numberInput}
                    aria-label={`${param.nombre} valor numérico`}
                  />
                </div>
              ) : (
                <input
                  type="text"
                  value={currentValue || ''}
                  onChange={(e) => handleChange(param.nombre, e.target.value)}
                  placeholder={`Valor para ${param.nombre}`}
                  style={styles.textInput}
                  aria-label={`${param.nombre} valor texto`}
                />
              )}
            </div>
          )
        })}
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
    paddingBottom: '12px',
    borderBottom: '1px solid var(--border)',
  },
  title: {
    fontSize: '14px',
    fontWeight: 600,
  },
  subtitle: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    marginTop: '2px',
  },
  resetAllBtn: {
    fontSize: '12px',
    padding: '4px 10px',
    background: 'var(--bg-card)',
    color: 'var(--text-secondary)',
    borderRadius: '6px',
    border: '1px solid var(--border)',
  },
  paramsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    maxHeight: '400px',
    overflowY: 'auto',
    paddingRight: '4px',
  },
  paramItem: {
    background: 'var(--bg-card)',
    borderRadius: 'var(--radius-sm)',
    padding: '12px',
  },
  paramHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '4px',
  },
  paramLabel: {
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  unit: {
    fontWeight: 400,
    color: 'var(--text-secondary)',
  },
  paramValueDisplay: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  currentValue: {
    fontSize: '13px',
    fontWeight: 600,
  },
  resetBtn: {
    fontSize: '14px',
    background: 'none',
    color: 'var(--text-secondary)',
    padding: '2px 4px',
    borderRadius: '4px',
    lineHeight: 1,
  },
  paramDesc: {
    fontSize: '11px',
    color: 'var(--text-secondary)',
    marginBottom: '8px',
    lineHeight: 1.4,
  },
  sliderRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  slider: {
    flex: 1,
    height: '4px',
    appearance: 'auto',
    cursor: 'pointer',
    accentColor: 'var(--accent)',
  },
  rangeLabel: {
    fontSize: '11px',
    color: 'var(--text-secondary)',
    minWidth: '28px',
    textAlign: 'center',
  },
  numberInput: {
    width: '60px',
    padding: '4px 6px',
    fontSize: '12px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    color: 'var(--text-primary)',
    borderRadius: '4px',
    textAlign: 'center',
  },
  textInput: {
    width: '100%',
    padding: '8px 10px',
    fontSize: '13px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    color: 'var(--text-primary)',
    borderRadius: '6px',
  },
  empty: {
    background: 'var(--bg-secondary)',
    borderRadius: 'var(--radius)',
    padding: '30px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    textAlign: 'center',
  },
}
