import React, { useState } from 'react'
import { X, Save, Trash2, FileText, MapPin } from 'lucide-react'
import useStore from '../../store/useStore'

const STATUS_OPTIONS = [
  { value: 'not_home',       label: '🏠 Not Home',        color: 'bg-gray-100 text-gray-700 border-gray-300' },
  { value: 'not_interested', label: '🚫 Not Interested',  color: 'bg-red-50 text-red-700 border-red-300' },
  { value: 'follow_up',      label: '🔔 Follow Up',       color: 'bg-amber-50 text-amber-700 border-amber-300' },
  { value: 'quoted',         label: '📋 Quoted',          color: 'bg-blue-50 text-blue-700 border-blue-300' },
  { value: 'closed',         label: '✅ Closed / Won',    color: 'bg-green-50 text-green-700 border-green-300' },
]

export default function CustomerModal({ customer, latlng, onClose }) {
  const addCustomer = useStore((s) => s.addCustomer)
  const updateCustomer = useStore((s) => s.updateCustomer)
  const deleteCustomer = useStore((s) => s.deleteCustomer)
  const setActiveView = useStore((s) => s.setActiveView)
  const setSelectedCustomerId = useStore((s) => s.setSelectedCustomerId)

  const isNew = !customer

  const [form, setForm] = useState({
    name: customer?.name || '',
    address: customer?.address || '',
    phone: customer?.phone || '',
    email: customer?.email || '',
    status: customer?.status || 'not_home',
    notes: customer?.notes || '',
  })

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSave = () => {
    if (isNew) {
      addCustomer({ ...form, lat: latlng.lat, lng: latlng.lng })
    } else {
      updateCustomer(customer.id, form)
    }
    onClose()
  }

  const handleDelete = () => {
    if (confirm('Delete this contact?')) {
      deleteCustomer(customer.id)
      onClose()
    }
  }

  const handleOpenDocuments = () => {
    if (!isNew) {
      setSelectedCustomerId(customer.id)
      setActiveView('documents')
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div className="flex items-center gap-2 text-slate-700">
            <MapPin className="w-5 h-5 text-blue-500" />
            <h2 className="text-lg font-semibold">
              {isNew ? 'New Contact' : (customer.name || 'Edit Contact')}
            </h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Status selector */}
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Status</label>
            <div className="grid grid-cols-1 gap-1.5">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setForm((f) => ({ ...f, status: opt.value }))}
                  className={`flex items-center px-3 py-2 rounded-lg border text-sm font-medium transition-all ${
                    form.status === opt.value
                      ? opt.color + ' ring-2 ring-offset-1 ring-current'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Contact info */}
          <div className="space-y-3">
            {[
              { field: 'name', label: 'Name', placeholder: 'Homeowner name' },
              { field: 'address', label: 'Address', placeholder: '123 Main St, City, State' },
              { field: 'phone', label: 'Phone', placeholder: '(555) 000-0000', type: 'tel' },
              { field: 'email', label: 'Email', placeholder: 'name@email.com', type: 'email' },
            ].map(({ field, label, placeholder, type = 'text' }) => (
              <div key={field}>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">{label}</label>
                <input
                  type={type}
                  value={form[field]}
                  onChange={set(field)}
                  placeholder={placeholder}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            ))}

            {/* Notes */}
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Notes</label>
              <textarea
                value={form.notes}
                onChange={set('notes')}
                placeholder="Add notes about this visit..."
                rows={3}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>
          </div>

          {/* Coordinates */}
          <div className="text-xs text-slate-400 text-center">
            📍 {latlng?.lat?.toFixed(5)}, {latlng?.lng?.toFixed(5)}
          </div>
        </div>

        {/* Actions */}
        <div className="px-5 py-4 border-t bg-slate-50 rounded-b-2xl flex gap-2">
          {!isNew && (
            <>
              <button
                onClick={handleDelete}
                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete contact"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={handleOpenDocuments}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors font-medium"
              >
                <FileText className="w-4 h-4" /> Documents
              </button>
            </>
          )}
          <div className="flex-1" />
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Save className="w-4 h-4" /> {isNew ? 'Add Pin' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}
