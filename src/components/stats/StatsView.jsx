import React from 'react'
import {
  DoorOpen, Target, TrendingUp, CheckCircle2, Clock,
  XCircle, Home, Users, BarChart3
} from 'lucide-react'
import useStore from '../../store/useStore'

function StatCard({ icon: Icon, label, value, sub, color, bg }) {
  return (
    <div className={`${bg} rounded-2xl p-5 border border-white/50 shadow-sm`}>
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2 rounded-xl ${color} bg-white/60`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="text-3xl font-bold text-slate-800">{value}</div>
      <div className="text-sm font-medium text-slate-600 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  )
}

function ProgressBar({ label, value, max, color }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-slate-600 font-medium">{label}</span>
        <span className="text-slate-500">{value} ({pct.toFixed(0)}%)</span>
      </div>
      <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export default function StatsView() {
  const getStats = useStore((s) => s.getStats)
  const customers = useStore((s) => s.customers)
  const doorsKnockedToday = useStore((s) => s.doorsKnockedToday)

  const stats = getStats()

  // Revenue estimates from closed deals
  const services = useStore((s) => s.services)
  const closedCustomers = customers.filter((c) => c.status === 'closed')
  const quotedCustomers = customers.filter((c) => ['quoted', 'closed'].includes(c.status))

  // Last 7 contacts
  const recentContacts = [...customers]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 7)

  const STATUS_META = [
    { status: 'not_home',       label: 'Not Home',       color: 'bg-gray-400',  bar: 'bg-gray-400' },
    { status: 'not_interested', label: 'Not Interested', color: 'bg-red-500',   bar: 'bg-red-400' },
    { status: 'follow_up',      label: 'Follow Up',      color: 'bg-amber-400', bar: 'bg-amber-400' },
    { status: 'quoted',         label: 'Quoted',         color: 'bg-blue-500',  bar: 'bg-blue-500' },
    { status: 'closed',         label: 'Closed / Won',   color: 'bg-green-500', bar: 'bg-green-500' },
  ]

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Sales Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Today's performance at a glance</p>
        </div>

        {/* Top stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={DoorOpen}
            label="Doors Knocked"
            value={stats.doorsKnocked}
            sub="Today"
            color="text-blue-600"
            bg="bg-blue-50"
          />
          <StatCard
            icon={Users}
            label="Total Contacts"
            value={stats.totalContacts}
            sub="All time"
            color="text-purple-600"
            bg="bg-purple-50"
          />
          <StatCard
            icon={Target}
            label="Quoted"
            value={stats.quoted}
            sub="Presentations given"
            color="text-amber-600"
            bg="bg-amber-50"
          />
          <StatCard
            icon={CheckCircle2}
            label="Closed / Won"
            value={stats.closed}
            sub="Deals signed"
            color="text-green-600"
            bg="bg-green-50"
          />
        </div>

        {/* Close rate hero */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 mb-6 text-white shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-1">
                Close Rate
              </div>
              <div className="text-6xl font-black text-white">
                {stats.closeRate}<span className="text-3xl text-slate-400">%</span>
              </div>
              <div className="text-sm text-slate-400 mt-2">
                {stats.closed} closed out of {stats.quoted} quoted
              </div>
            </div>
            <div className="relative w-28 h-28">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#334155" strokeWidth="12" />
                <circle
                  cx="50" cy="50" r="40" fill="none"
                  stroke={parseFloat(stats.closeRate) >= 30 ? '#10B981' : parseFloat(stats.closeRate) >= 15 ? '#F59E0B' : '#EF4444'}
                  strokeWidth="12"
                  strokeDasharray={`${(parseFloat(stats.closeRate) / 100) * 251.2} 251.2`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-slate-400" />
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-700 grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-xl font-bold text-amber-400">{stats.followUp}</div>
              <div className="text-xs text-slate-500">Follow Ups</div>
            </div>
            <div>
              <div className="text-xl font-bold text-red-400">{stats.notInterested}</div>
              <div className="text-xs text-slate-500">Not Interested</div>
            </div>
            <div>
              <div className="text-xl font-bold text-slate-400">{stats.notHome}</div>
              <div className="text-xs text-slate-500">Not Home</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Status breakdown */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-slate-500" />
              Status Breakdown
            </h3>
            <div className="space-y-3">
              {STATUS_META.map(({ status, label, bar }) => (
                <ProgressBar
                  key={status}
                  label={label}
                  value={customers.filter((c) => c.status === status).length}
                  max={customers.length || 1}
                  color={bar}
                />
              ))}
            </div>
          </div>

          {/* Recent activity */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              Recent Activity
            </h3>
            {recentContacts.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                No contacts yet. Add pins on the map!
              </div>
            ) : (
              <div className="space-y-2">
                {recentContacts.map((c) => {
                  const meta = STATUS_META.find((m) => m.status === c.status)
                  return (
                    <div key={c.id} className="flex items-center gap-3 py-2 border-b border-slate-100 last:border-0">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${meta?.color}`} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-slate-700 truncate">
                          {c.name || 'Unnamed'}
                        </div>
                        <div className="text-xs text-slate-400 truncate">{c.address || 'No address'}</div>
                      </div>
                      <div className="text-xs text-slate-400 flex-shrink-0">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Efficiency metrics */}
        {customers.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 text-center">
              <div className="text-2xl font-bold text-slate-800">
                {stats.doorsKnocked > 0
                  ? (stats.totalContacts / stats.doorsKnocked * 100).toFixed(0)
                  : 0}%
              </div>
              <div className="text-sm text-slate-500 mt-1">Contact Rate</div>
              <div className="text-xs text-slate-400">Contacts / Doors Knocked</div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 text-center">
              <div className="text-2xl font-bold text-slate-800">
                {stats.totalContacts > 0
                  ? (stats.quoted / stats.totalContacts * 100).toFixed(0)
                  : 0}%
              </div>
              <div className="text-sm text-slate-500 mt-1">Quote Rate</div>
              <div className="text-xs text-slate-400">Quoted / Total Contacts</div>
            </div>
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 text-center">
              <div className="text-2xl font-bold text-slate-800">
                {stats.doorsKnocked > 0
                  ? Math.round(stats.doorsKnocked / Math.max(stats.closed, 1))
                  : '—'}
              </div>
              <div className="text-sm text-slate-500 mt-1">Doors Per Sale</div>
              <div className="text-xs text-slate-400">Today's efficiency</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
