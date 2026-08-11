import { useState, useRef, useEffect, Suspense, useMemo } from 'react'
import { Canvas, useFrame, useLoader } from '@react-three/fiber'
import { OrbitControls, Center, Grid, Environment } from '@react-three/drei'
import * as THREE from 'three'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader'

// Componente que carga y muestra un STL desde URL
function STLModel({ url, color = '#7c5cff', position = [0, 0, 0], opacity = 1 }) {
  const [geometry, setGeometry] = useState(null)
  const [error, setError] = useState(false)
  const meshRef = useRef()

  useEffect(() => {
    if (!url) return
    const loader = new STLLoader()
    loader.load(
      url,
      (geo) => {
        geo.computeVertexNormals()
        // Centrar la geometría
        geo.center()
        setGeometry(geo)
      },
      undefined,
      () => setError(true)
    )
  }, [url])

  if (error || !geometry) return null

  return (
    <mesh ref={meshRef} geometry={geometry} position={position}>
      <meshPhysicalMaterial
        color={color}
        metalness={0.1}
        roughness={0.4}
        transparent={opacity < 1}
        opacity={opacity}
        clearcoat={0.3}
        clearcoatRoughness={0.2}
      />
    </mesh>
  )
}

// Preview placeholder cuando no hay STL generado
function AssemblyPreview({ selections }) {
  const groupRef = useRef()

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.2
    }
  })

  // Colores por capa: azul=capa1, verde=capa2, naranja=capa3
  const capaColors = ['#4a9eff', '#4ae88a', '#ff8c4a']

  // Formas representativas de cada capa
  const capaShapes = [
    // Capa 1: morsa - dos bloques enfrentados
    (color) => (
      <group>
        <mesh position={[-0.4, 0, 0]}>
          <boxGeometry args={[0.3, 0.6, 0.8]} />
          <meshPhysicalMaterial color={color} metalness={0.2} roughness={0.4} />
        </mesh>
        <mesh position={[0.4, 0, 0]}>
          <boxGeometry args={[0.3, 0.6, 0.8]} />
          <meshPhysicalMaterial color={color} metalness={0.2} roughness={0.4} />
        </mesh>
        {/* Riel base */}
        <mesh position={[0, -0.4, 0]}>
          <boxGeometry args={[1.2, 0.15, 0.5]} />
          <meshPhysicalMaterial color={color} metalness={0.3} roughness={0.3} />
        </mesh>
      </group>
    ),
    // Capa 2: soporte 90° - forma de L
    (color) => (
      <group>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.3, 1.4, 0.5]} />
          <meshPhysicalMaterial color={color} metalness={0.2} roughness={0.4} />
        </mesh>
        <mesh position={[-0.5, -0.6, 0]}>
          <boxGeometry args={[1, 0.3, 0.5]} />
          <meshPhysicalMaterial color={color} metalness={0.2} roughness={0.4} />
        </mesh>
        {/* Gusset */}
        <mesh position={[-0.2, -0.3, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.5, 0.1, 0.4]} />
          <meshPhysicalMaterial color={color} metalness={0.2} roughness={0.4} />
        </mesh>
      </group>
    ),
    // Capa 3: clamp - forma de C
    (color) => (
      <group>
        {/* Brazo vertical */}
        <mesh position={[0.5, 0, 0]}>
          <boxGeometry args={[0.25, 1.2, 0.8]} />
          <meshPhysicalMaterial color={color} metalness={0.2} roughness={0.4} />
        </mesh>
        {/* Mandíbula superior */}
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1, 0.2, 0.8]} />
          <meshPhysicalMaterial color={color} metalness={0.2} roughness={0.4} />
        </mesh>
        {/* Mandíbula inferior */}
        <mesh position={[0, -0.5, 0]}>
          <boxGeometry args={[1, 0.2, 0.8]} />
          <meshPhysicalMaterial color={color} metalness={0.2} roughness={0.4} />
        </mesh>
        {/* Tornillo */}
        <mesh position={[0, -0.7, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.4, 16]} />
          <meshPhysicalMaterial color="#888" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Knob */}
        <mesh position={[0, -0.95, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.15, 16]} />
          <meshPhysicalMaterial color="#555" metalness={0.5} roughness={0.3} />
        </mesh>
      </group>
    ),
  ]

  return (
    <group ref={groupRef}>
      {selections.map((sel, i) => {
        if (!sel) return null
        const yOffset = (2 - i) * 1.8 - 1.8
        return (
          <group key={i} position={[0, yOffset, 0]}>
            {capaShapes[i](capaColors[i])}
            {/* Conectores dovetail entre capas */}
            {i < 2 && selections[i + 1] && (
              <mesh position={[0, -0.8, 0]}>
                <boxGeometry args={[0.4, 0.15, 0.25]} />
                <meshPhysicalMaterial color="#ccc" metalness={0.5} roughness={0.2} />
              </mesh>
            )}
          </group>
        )
      })}
    </group>
  )
}

// Grilla de piso
function FloorGrid() {
  return (
    <Grid
      args={[10, 10]}
      cellSize={0.5}
      cellThickness={0.5}
      cellColor="#404040"
      sectionSize={2}
      sectionThickness={1}
      sectionColor="#606060"
      fadeDistance={8}
      fadeStrength={1}
      position={[0, -2.5, 0]}
    />
  )
}

export default function Viewer3D({ selections = [], stlUrl = null, stlUrls = [] }) {
  const [autoRotate, setAutoRotate] = useState(true)
  const [wireframe, setWireframe] = useState(false)
  const hasSelection = selections.some(s => s !== null)

  const capaColors = ['#4a9eff', '#4ae88a', '#ff8c4a']

  const styles = {
    container: {
      background: '#1a1a2e',
      borderRadius: 'var(--radius, 12px)',
      overflow: 'hidden',
      position: 'relative',
      height: '100%',
      minHeight: '350px',
      border: '1px solid rgba(255,255,255,0.08)',
    },
    controls: {
      position: 'absolute',
      bottom: '12px',
      right: '12px',
      display: 'flex',
      gap: '6px',
      zIndex: 10,
    },
    controlBtn: {
      background: 'rgba(30,30,50,0.9)',
      border: '1px solid rgba(255,255,255,0.15)',
      color: '#ccc',
      padding: '6px 12px',
      borderRadius: '6px',
      fontSize: '11px',
      cursor: 'pointer',
      backdropFilter: 'blur(8px)',
      transition: 'all 0.2s',
    },
    info: {
      position: 'absolute',
      top: '12px',
      left: '12px',
      display: 'flex',
      gap: '6px',
      zIndex: 10,
    },
    badge: (color) => ({
      background: color + '22',
      border: `1px solid ${color}55`,
      color: color,
      padding: '3px 8px',
      borderRadius: '4px',
      fontSize: '10px',
      fontWeight: 'bold',
    }),
    placeholder: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      minHeight: '350px',
      color: '#666',
      flexDirection: 'column',
      gap: '12px',
      background: '#1a1a2e',
      borderRadius: 'var(--radius, 12px)',
      border: '1px solid rgba(255,255,255,0.08)',
    },
    hint: {
      fontSize: '12px',
      color: '#555',
      maxWidth: '250px',
      textAlign: 'center',
      lineHeight: '1.4',
    },
  }

  if (!hasSelection && !stlUrl && stlUrls.length === 0) {
    return (
      <div style={styles.placeholder}>
        <span style={{ fontSize: '56px' }}>🔩</span>
        <span style={{ fontSize: '14px', color: '#888' }}>Vista 3D</span>
        <span style={styles.hint}>
          Seleccioná piezas de cada capa para ver el ensamble armado acá
        </span>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      {/* Badges de capas seleccionadas */}
      <div style={styles.info}>
        {selections.map((sel, i) =>
          sel ? (
            <span key={i} style={styles.badge(capaColors[i])}>
              C{i + 1}: {sel}
            </span>
          ) : null
        )}
      </div>

      <Canvas
        camera={{ position: [4, 3, 4], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        shadows
      >
        {/* Iluminación */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[5, 8, 5]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-3, 2, -3]} intensity={0.3} color="#6688ff" />
        <pointLight position={[0, 5, 0]} intensity={0.3} color="#ffaa44" />

        <Suspense fallback={null}>
          <Center>
            {/* Si tenemos STL reales, mostrarlos */}
            {stlUrl && (
              <STLModel url={stlUrl} color="#7c5cff" />
            )}

            {/* Si tenemos múltiples STLs (uno por capa) */}
            {stlUrls.length > 0 && stlUrls.map((url, i) => (
              <STLModel
                key={i}
                url={url}
                color={capaColors[i]}
                position={[0, (2 - i) * 1.5, 0]}
              />
            ))}

            {/* Si no hay STL, mostrar preview con formas */}
            {!stlUrl && stlUrls.length === 0 && hasSelection && (
              <AssemblyPreview selections={selections} />
            )}
          </Center>
        </Suspense>

        <FloorGrid />
        <OrbitControls
          autoRotate={autoRotate}
          autoRotateSpeed={1.5}
          enablePan={true}
          enableZoom={true}
          minDistance={2}
          maxDistance={12}
          target={[0, 0, 0]}
        />
      </Canvas>

      {/* Controles */}
      <div style={styles.controls}>
        <button
          style={styles.controlBtn}
          onClick={() => setAutoRotate(!autoRotate)}
          title="Rotación automática"
        >
          {autoRotate ? '⏸' : '▶'} Rotar
        </button>
        <button
          style={styles.controlBtn}
          onClick={() => setWireframe(!wireframe)}
          title="Wireframe"
        >
          🔲 Wire
        </button>
      </div>
    </div>
  )
}
