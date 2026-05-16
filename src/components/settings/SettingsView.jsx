import React, { useState } from 'react'
import { Save, Building2, Phone, Mail, Globe, Hash, FileText } from 'lucide-react'
import useStore from '../../store/useStore'

export default function SettingsView() {
  const companyInfo = useStore((s) => s.companyInfo)
  const updateCompanyInfo = useStore((s) => s.updateCompanyInfo)
  const [form, setForm] = useState({ ...companyInfo })
  const [saved, setSaved] = useState(false)

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }))

  const handleSave = () => {
    updateCompanyInfo(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const fields = [
    { field: 'name', label: 'Company Name', icon: Building2, placeholder: 'Acme Solar & Roofing' },
    { field: 'tagline', label: 'Tagline', icon: FileText, placeholder: 'Quality service you can trust.' },
    { field: 'address', label: 'Address', icon: Building2, placeholder: '123 Business Ave, City, State 12345' },
    { field: 'phone', label: 'Phone', icon: Phone, placeholder: '(555) 000-0000', type: 'tel' },
    { field: 'email', label: 'Email', icon: Mail, placeholder: 'contact@company.com', type: 'email' },
    { field: 'website', label: 'Website', icon: Globe, placeholder: 'www.company.com' },
    { field: 'licenseNumber', label: 'License Number', icon: Hash, placeholder: 'LIC-12345678' },
  ]

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
          <p className="text-slate-500 text-sm mt-1">Company info appears on all generated documents</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-800 mb-5 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-500" />
            Company Information
          </h2>
          <div className="space-y-4">
            {fields.map(({ field, label, icon: Icon, placeholder, type = 'text' }) => (
              <div key={field}>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                  {label}
                </label>
                <div className="relative">
                  <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={type}
                    value={form[field] || ''}
                    onChange={set(field)}
                    placeholder={placeholder}
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t flex justify-end">
            <button
              onClick={handleSave}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                saved
                  ? 'bg-green-600 text-white'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <Save className="w-4 h-4" />
              {saved ? 'Saved!' : 'Save Settings'}
            </button>
          </div>
        </div>

        {/* Data management */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mt-4">
          <h2 className="font-semibold text-slate-800 mb-4">Data Management</h2>
          <p className="text-sm text-slate-500 mb-4">
            All data is stored locally in your browser. Export a backup or clear all data.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => {
                const data = {
                  customers: useStore.getState().customers,
                  services: useStore.getState().services,
                  documents: useStore.getState().documents,
                  companyInfo: useStore.getState().companyInfo,
                  exportedAt: new Date().toISOString(),
                }
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `knockcrm-backup-${Date.now()}.json`
                a.click()
                URL.revokeObjectURL(url)
              }}
              className="px-4 py-2 border border-slate-200 text-slate-700 text-sm rounded-lg hover:bg-slate-50 transition-colors"
            >
              Export Backup (JSON)
            </button>
            <button
              onClick={() => {
                if (confirm('This will delete ALL contacts, documents, and data. This cannot be undone. Are you sure?')) {
                  localStorage.removeItem('knockcrm-v1')
                  window.location.reload()
                }
              }}
              className="px-4 py-2 border border-red-200 text-red-600 text-sm rounded-lg hover:bg-red-50 transition-colors"
            >
              Clear All Data
            </button>
          </div>
        </div>

        <div className="mt-4 text-center text-xs text-slate-400">
          KnockCRM v1.0 · Built for door-to-door sales professionals
        </div>
      </div>
    </div>
  )
}
