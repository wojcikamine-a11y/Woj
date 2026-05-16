import React, { useState } from 'react'
import {
  Search, Filter, ChevronRight, Phone, Mail, MapPin,
  FileText, Edit3, Trash2, X, Save, Map
} from 'lucide-react'
import useStore from '../../store/useStore'

const STATUS_CONFIG = {
  not_home:        { color: 'bg-gray-100 text-gray-700',  dot: 'bg-gray-400',  label: 'Not Home' },
  not_interested:  { color: 'bg-red-100 text-red-700',    dot: 'bg-red-500',   label: 'Not Interested' },
  follow_up:       { color: 'bg-amber-100 text-amber-700',dot: 'bg-amber-400', label: 'Follow Up' },
  quoted:          { color: 'bg-blue-100 text-blue-700',  dot: 'bg-blue-500',  label: 'Quoted' },
  closed:          { color: 'bg-green-100 text-green-700',dot: 'bg-green-500', label: 'Closed / Won' },
}

const STATUS_OPTIONS = Object.entries(STATUS_CONFIG).map(([value, cfg]) => ({ value, ...cfg }))

function EditModal({ customer, onClose }) {
  const updateCustomer = useStore((s) => s.updateCustomer)
  const [form, setForm] = useState({ ...customer })
  const set = (f) => (e) => setForm((prev) => ({ ...prev, [f]: e.target.value }))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-semibold text-slate-800">Edit Contact</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Status</label>
            <select
              value={form.status}
              onChange={set('status')}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          {[
            { field: 'name', label: 'Name', placeholder: 'Homeowner name' },
            { field: 'address', label: 'Address', placeholder: '123 Main St' },
            { field: 'phone', label: 'Phone', placeholder: '(555) 000-0000' },
            { field: 'email', label: 'Email', placeholder: 'name@email.com' },
          ].map(({ field, label, placeholder }) => (
            <div key={field}>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">{label}</label>
              <input
                value={form[field] || ''}
                onChange={set(field)}
                placeholder={placeholder}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ))}
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Notes</label>
            <textarea
              value={form.notes || ''}
              onChange={set('notes')}
              rows={4}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>
        </div>
        <div className="px-5 py-4 border-t bg-slate-50 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
          <button
            onClick={() => { updateCustomer(customer.id, form); onClose() }}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
          >
            <Save className="w-4 h-4" /> Save
          </button>
        </div>
      </div>
    </div>
  )
}

export default function CRMView() {
  const customers = useStore((s) => s.customers)
  const deleteCustomer = useStore((s) => s.deleteCustomer)
  const setActiveView = useStore((s) => s.setActiveView)
  const setSelectedCustomerId = useStore((s) => s.setSelectedCustomerId)

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [editing, setEditing] = useState(null)
  const [selectedId, setSelectedId] = useState(null)

  const filtered = customers.filter((c) => {
    const matchStatus = filterStatus === 'all' || c.status === filterStatus
    const q = search.toLowerCase()
    const matchSearch = !q ||
      c.name?.toLowerCase().includes(q) ||
      c.address?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  const selected = customers.find((c) => c.id === selectedId)

  return (
    <div className="flex h-full bg-slate-50">
      {/* List panel */}
      <div className="w-80 flex flex-col border-r border-slate-200 bg-white">
        <div className="p-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800 mb-3">Contacts</h2>
          <div className="relative mb-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contacts..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Statuses ({customers.length})</option>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label} ({customers.filter((c) => c.status === o.value).length})
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <MapPin className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No contacts found</p>
              <p className="text-xs mt-1">Add pins on the map to see contacts here</p>
            </div>
          ) : (
            filtered.map((c) => {
              const cfg = STATUS_CONFIG[c.status] || STATUS_CONFIG.not_home
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full text-left px-4 py-3 border-b border-slate-100 hover:bg-slate-50 transition-colors ${
                    selectedId === c.id ? 'bg-blue-50 border-l-2 border-l-blue-500' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
                    <span className="font-medium text-sm text-slate-800 truncate">
                      {c.name || 'Unnamed Contact'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5 pl-4 truncate">
                    {c.address || 'No address'}
                  </div>
                  <div className="pl-4 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${cfg.color}`}>
                      {cfg.label}
                    </span>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* Detail panel */}
      <div className="flex-1 overflow-y-auto">
        {!selected ? (
          <div className="h-full flex items-center justify-center text-slate-400">
            <div className="text-center">
              <ChevronRight className="w-12 h-12 mx-auto mb-2 opacity-20" />
              <p className="text-sm">Select a contact to view details</p>
            </div>
          </div>
        ) : (
          <div className="max-w-2xl mx-auto p-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              {/* Header bar */}
              <div
                className="h-2"
                style={{ background: STATUS_CONFIG[selected.status]?.dot?.replace('bg-', '') }}
              />
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">
                      {selected.name || 'Unnamed Contact'}
                    </h2>
                    <span className={`inline-block mt-1 text-sm px-3 py-1 rounded-full ${STATUS_CONFIG[selected.status]?.color}`}>
                      {STATUS_CONFIG[selected.status]?.label}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditing(selected)}
                      className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
                      title="Edit"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Delete this contact?')) {
                          deleteCustomer(selected.id)
                          setSelectedId(null)
                        }
                      }}
                      className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {selected.address && (
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      {selected.address}
                    </div>
                  )}
                  {selected.phone && (
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <a href={`tel:${selected.phone}`} className="hover:text-blue-600">{selected.phone}</a>
                    </div>
                  )}
                  {selected.email && (
                    <div className="flex items-center gap-3 text-sm text-slate-600">
                      <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <a href={`mailto:${selected.email}`} className="hover:text-blue-600">{selected.email}</a>
                    </div>
                  )}
                </div>

                {selected.notes && (
                  <div className="mt-5 p-4 bg-amber-50 border border-amber-100 rounded-xl">
                    <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider mb-1">Notes</p>
                    <p className="text-sm text-amber-900 whitespace-pre-wrap">{selected.notes}</p>
                  </div>
                )}

                <div className="mt-5 text-xs text-slate-400">
                  Added {new Date(selected.createdAt).toLocaleDateString('en-US', {
                    month: 'long', day: 'numeric', year: 'numeric'
                  })}
                  {selected.updatedAt && ` · Updated ${new Date(selected.updatedAt).toLocaleDateString()}`}
                </div>

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => {
                      setSelectedCustomerId(selected.id)
                      setActiveView('documents')
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <FileText className="w-4 h-4" /> Create Document
                  </button>
                  <button
                    onClick={() => setActiveView('map')}
                    className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-600 text-sm rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <Map className="w-4 h-4" /> View on Map
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {editing && <EditModal customer={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
