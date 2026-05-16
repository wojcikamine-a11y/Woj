import React, { useState } from 'react'
import { Plus, Edit3, Trash2, Briefcase, X, Save, DollarSign } from 'lucide-react'
import useStore from '../../store/useStore'

function ServiceForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial || { name: '', price: '', unit: 'job', description: '' }
  )
  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }))

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
      <h3 className="font-semibold text-slate-800 mb-4">
        {initial ? 'Edit Service' : 'New Service'}
      </h3>
      <div className="space-y-3">
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Service Name *</label>
          <input
            value={form.name}
            onChange={set('name')}
            placeholder="e.g. Solar Panel Installation"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Price ($)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="number"
                value={form.price}
                onChange={set('price')}
                placeholder="0.00"
                className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Per Unit</label>
            <select
              value={form.unit}
              onChange={set('unit')}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {['job', 'system', 'unit', 'window', 'panel', 'sq ft', 'hour', 'month'].map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={set('description')}
            placeholder="Brief description of the service..."
            rows={3}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
        <button
          onClick={() => form.name && onSave(form)}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50"
          disabled={!form.name}
        >
          <Save className="w-4 h-4" /> Save Service
        </button>
      </div>
    </div>
  )
}

export default function ServicesView() {
  const services = useStore((s) => s.services)
  const addService = useStore((s) => s.addService)
  const updateService = useStore((s) => s.updateService)
  const deleteService = useStore((s) => s.deleteService)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const handleAdd = (form) => {
    addService({ ...form, price: parseFloat(form.price) || 0 })
    setShowForm(false)
  }

  const handleUpdate = (id, form) => {
    updateService(id, { ...form, price: parseFloat(form.price) || 0 })
    setEditingId(null)
  }

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Services Catalog</h1>
            <p className="text-slate-500 text-sm mt-1">Configure the services you sell for proposals and documents</p>
          </div>
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add Service
            </button>
          )}
        </div>

        {showForm && (
          <div className="mb-4">
            <ServiceForm
              onSave={handleAdd}
              onCancel={() => setShowForm(false)}
            />
          </div>
        )}

        <div className="space-y-3">
          {services.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm">
              <Briefcase className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-slate-500">No services yet. Add your first service above.</p>
            </div>
          ) : (
            services.map((svc) => (
              <div key={svc.id}>
                {editingId === svc.id ? (
                  <ServiceForm
                    initial={svc}
                    onSave={(form) => handleUpdate(svc.id, form)}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex items-start gap-4">
                    <div className="p-2.5 bg-blue-50 rounded-xl flex-shrink-0">
                      <Briefcase className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-slate-800">{svc.name}</h3>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            onClick={() => setEditingId(svc.id)}
                            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Delete this service?')) deleteService(svc.id)
                            }}
                            className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-lg font-bold text-green-600">
                          ${svc.price?.toLocaleString()}
                        </span>
                        <span className="text-sm text-slate-400">per {svc.unit}</span>
                      </div>
                      {svc.description && (
                        <p className="text-sm text-slate-500 mt-1">{svc.description}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
