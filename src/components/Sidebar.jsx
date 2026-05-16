import React from 'react'
import {
  Map, Users, BarChart2, Briefcase, FileText,
  Settings, DoorOpen, Plus, Minus, RotateCcw
} from 'lucide-react'
import useStore from '../store/useStore'

const NAV = [
  { id: 'map', label: 'Map', icon: Map },
  { id: 'crm', label: 'Contacts', icon: Users },
  { id: 'stats', label: 'Dashboard', icon: BarChart2 },
  { id: 'services', label: 'Services', icon: Briefcase },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export default function Sidebar() {
  const activeView = useStore((s) => s.activeView)
  const setActiveView = useStore((s) => s.setActiveView)
  const doorsKnockedToday = useStore((s) => s.doorsKnockedToday)
  const incrementDoors = useStore((s) => s.incrementDoors)
  const decrementDoors = useStore((s) => s.decrementDoors)
  const resetDoors = useStore((s) => s.resetDoors)
  const getStats = useStore((s) => s.getStats)
  const stats = getStats()

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col h-full shadow-2xl z-10">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <DoorOpen className="w-7 h-7 text-blue-400" />
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">KnockCRM</h1>
            <p className="text-xs text-slate-400">Door-to-Door Sales</p>
          </div>
        </div>
      </div>

      {/* Door Counter */}
      <div className="mx-3 mt-4 bg-slate-800 rounded-xl p-3 border border-slate-700">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Today's Doors</p>
        <div className="flex items-center justify-between">
          <button
            onClick={decrementDoors}
            className="w-8 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 flex items-center justify-center transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
          <div className="text-center">
            <span className="text-3xl font-bold text-blue-400">{doorsKnockedToday}</span>
            <p className="text-xs text-slate-500">knocked</p>
          </div>
          <button
            onClick={incrementDoors}
            className="w-8 h-8 rounded-lg bg-blue-600 hover:bg-blue-500 flex items-center justify-center transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-1 mt-3 text-center">
          <div className="bg-slate-700 rounded-lg p-1.5">
            <div className="text-sm font-bold text-amber-400">{stats.quoted}</div>
            <div className="text-xs text-slate-500">Quoted</div>
          </div>
          <div className="bg-slate-700 rounded-lg p-1.5">
            <div className="text-sm font-bold text-green-400">{stats.closed}</div>
            <div className="text-xs text-slate-500">Closed</div>
          </div>
        </div>
        <div className="mt-2 bg-slate-700 rounded-lg p-2 text-center">
          <div className="text-lg font-bold text-white">{stats.closeRate}%</div>
          <div className="text-xs text-slate-400">Close Rate</div>
        </div>
        <button
          onClick={resetDoors}
          className="w-full mt-2 text-xs text-slate-500 hover:text-slate-300 flex items-center justify-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3 h-3" /> Reset for new day
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveView(id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeView === id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </nav>

      {/* Status legend */}
      <div className="px-4 py-3 border-t border-slate-700">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Pin Legend</p>
        <div className="space-y-1">
          {[
            { color: 'bg-gray-400', label: 'Not Home' },
            { color: 'bg-red-500', label: 'Not Interested' },
            { color: 'bg-amber-400', label: 'Follow Up' },
            { color: 'bg-blue-500', label: 'Quoted' },
            { color: 'bg-green-500', label: 'Closed / Won' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
              <span className="text-xs text-slate-400">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
