import React from 'react'
import Sidebar from './components/Sidebar'
import MapView from './components/map/MapView'
import CRMView from './components/crm/CRMView'
import StatsView from './components/stats/StatsView'
import ServicesView from './components/services/ServicesView'
import DocumentsView from './components/documents/DocumentsView'
import SettingsView from './components/settings/SettingsView'
import useStore from './store/useStore'

export default function App() {
  const activeView = useStore((s) => s.activeView)

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-hidden relative">
        {activeView === 'map' && <MapView />}
        {activeView === 'crm' && <CRMView />}
        {activeView === 'stats' && <StatsView />}
        {activeView === 'services' && <ServicesView />}
        {activeView === 'documents' && <DocumentsView />}
        {activeView === 'settings' && <SettingsView />}
      </main>
    </div>
  )
}
