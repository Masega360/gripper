import { useState } from 'react'
import PiezaCard from './PiezaCard.jsx'

const capaNames = {
  1: 'Base / Fijación',
  2: 'Cuerpo / Estructura',
  3: 'Terminal / Conector',
}

const capaColors = {
  1: 'var(--capa1)',
  2: 'var(--capa2)',
  3: 'var(--capa3)',
}

export default function CapaSelector({ capa, piezas, selected, onSelect }) {
  const [filter, setFilter] = useState('')

  const filtered = piezas.filter(p => {
    const name = (p.nombre || p.name || '').toLowerCase()
    return name.includes(filter.toLowerCase())
  })

  const styles = {
    container: {
      background: 'var(--bg-secondary)',
      borderRadius: 'var(--radius)',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      minHeight: '400px',
      border: `1px solid var(--border)`,
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingBottom: '12px',
      borderBottom: `2px solid ${capaColors[capa]}`,
    },
    title: {
      fontSize: '16px',
      fontWeight: 600,
      color: capaColors[capa],
    },
    subtitle: {
      fontSize: '12px',
      color: 'var(--text-secondary)',
    },
    count: {
      fontSize: '12px',
      background: 'var(--bg-card)',
      padding: '4px 10px',
      borderRadius: '12px',
      color: 'var(--text-secondary)',
    },
    search: {
      width: '100%',
      padding: '8px 12px',
      fontSize: '13px',
    },
    list: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      overflowY: 'auto',
      flex: 1,
    },
    empty: {
      textAlign: 'center',
      color: 'var(--text-secondary)',
      padding: '30px 0',
      fontSize: '14px',
    },
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>Capa {capa}</div>
          <div style={styles.subtitle}>{capaNames[capa]}</div>
        </div>
        <span style={styles.count}>{piezas.length} piezas</span>
      </div>

      {piezas.length > 3 && (
        <input
          style={styles.search}
          type="text"
          placeholder="Buscar pieza..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label={`Buscar pieza en capa ${capa}`}
        />
      )}

      <div style={styles.list}>
        {filtered.length === 0 ? (
          <div style={styles.empty}>
            {piezas.length === 0 ? '⏳ Cargando piezas...' : 'No se encontraron piezas'}
          </div>
        ) : (
          filtered.map(pieza => (
            <PiezaCard
              key={pieza.id || pieza.nombre || pieza.name}
              pieza={pieza}
              capa={capa}
              selected={selected && (selected.id === pieza.id || selected.nombre === pieza.nombre)}
              onClick={onSelect}
            />
          ))
        )}
      </div>
    </div>
  )
}
