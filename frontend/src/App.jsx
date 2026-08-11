import { useState } from 'react'
import EnsambleBuilder from './components/EnsambleBuilder.jsx'
import CamaGenerator from './components/CamaGenerator.jsx'
import IADesigner from './components/IADesigner.jsx'

function App() {
  const [activeTab, setActiveTab] = useState('ensamble')

  const tabs = [
    { id: 'ensamble', label: '🔧 Armar Ensamble' },
    { id: 'cama', label: '🖨️ Generar Cama' },
    { id: 'ia', label: '🤖 Diseñar con IA' },
  ]

  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>Gripper</h1>
          <p className="subtitle">Generador de soportes modulares para impresión 3D</p>
        </div>
        <nav className="tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              data-tab={tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="tab-content" key={activeTab}>
        {activeTab === 'ensamble' && <EnsambleBuilder />}
        {activeTab === 'cama' && <CamaGenerator />}
        {activeTab === 'ia' && <IADesigner />}
      </main>
    </div>
  )
}

export default App
