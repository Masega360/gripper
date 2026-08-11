import { useState } from 'react'

const capaColors = {
  1: { color: 'var(--capa1)', bg: 'var(--capa1-bg)', border: 'var(--capa1-border)' },
  2: { color: 'var(--capa2)', bg: 'var(--capa2-bg)', border: 'var(--capa2-border)' },
  3: { color: 'var(--capa3)', bg: 'var(--capa3-bg)', border: 'var(--capa3-border)' },
}

const capaIcons = {
  1: '🔩',
  2: '⚙️',
  3: '🔗',
}

export default function PiezaCard({ pieza, capa, selected, onClick, compact = false }) {
  const [hovered, setHovered] = useState(false)
  const colors = capaColors[capa] || capaColors[1]

  const styles = {
    card: {
      background: selected ? colors.bg : 'var(--bg-card)',
      border: `2px solid ${selected ? colors.color : hovered ? colors.border : 'var(--border)'}`,
      borderRadius: 'var(--radius)',
      padding: compact ? '12px' : '16px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      transform: hovered ? 'translateY(-2px)' : 'none',
      boxShadow: hovered ? 'var(--shadow)' : 'none',
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      marginBottom: compact ? '4px' : '8px',
    },
    icon: {
      fontSize: compact ? '20px' : '28px',
      width: compact ? '36px' : '44px',
      height: compact ? '36px' : '44px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: colors.bg,
      borderRadius: 'var(--radius-sm)',
      flexShrink: 0,
    },
    name: {
      fontSize: compact ? '13px' : '15px',
      fontWeight: 600,
      color: 'var(--text-primary)',
    },
    description: {
      fontSize: '12px',
      color: 'var(--text-secondary)',
      marginTop: '2px',
    },
    params: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '6px',
      marginTop: '10px',
    },
    param: {
      fontSize: '11px',
      background: 'var(--bg-secondary)',
      padding: '4px 8px',
      borderRadius: '4px',
      color: 'var(--text-secondary)',
    },
    badge: {
      fontSize: '10px',
      background: colors.bg,
      color: colors.color,
      padding: '2px 8px',
      borderRadius: '10px',
      fontWeight: 600,
      marginLeft: 'auto',
    },
  }

  return (
    <div
      style={styles.card}
      onClick={() => onClick && onClick(pieza)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick && onClick(pieza)}
      aria-pressed={selected}
      aria-label={`Pieza ${pieza.nombre || pieza.name}, Capa ${capa}`}
    >
      <div style={styles.header}>
        <div style={styles.icon}>
          {pieza.icono || capaIcons[capa]}
        </div>
        <div>
          <div style={styles.name}>{pieza.nombre || pieza.name}</div>
          {pieza.descripcion && !compact && (
            <div style={styles.description}>{pieza.descripcion}</div>
          )}
        </div>
        {selected && <span style={styles.badge}>✓ Elegida</span>}
      </div>

      {!compact && pieza.parametros && pieza.parametros.length > 0 && (
        <div style={styles.params}>
          {pieza.parametros.map((param, i) => (
            <span key={i} style={styles.param}>
              {param.nombre}: {param.valor}{param.unidad || ''}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
