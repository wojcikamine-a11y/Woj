import React, { useState } from 'react'
import {
  FileText, Plus, Trash2, Download, Eye, CheckCircle2,
  User, DollarSign, Calendar, X, ChevronDown, ChevronUp,
  PenLine, Printer
} from 'lucide-react'
import useStore from '../../store/useStore'
import SignatureModal from './SignatureModal'

// ── PDF Generator ─────────────────────────────────────────────────────────────
async function generatePDF({ company, customer, selectedServices, totalPrice, signatureDataUrl, docType }) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'letter' })

  const W = doc.internal.pageSize.getWidth()
  const margin = 50
  let y = 50

  // ── Header ──
  doc.setFillColor(30, 58, 138) // navy
  doc.rect(0, 0, W, 80, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text(company.name || 'My Company', margin, 35)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(company.tagline || '', margin, 52)
  const contactLine = [company.phone, company.email, company.website].filter(Boolean).join('  |  ')
  doc.text(contactLine, margin, 68)

  y = 110

  // ── Document title ──
  doc.setTextColor(30, 58, 138)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text(docType === 'proposal' ? 'SERVICE PROPOSAL' : 'SERVICE AGREEMENT', margin, y)
  y += 8

  doc.setDrawColor(30, 58, 138)
  doc.setLineWidth(1.5)
  doc.line(margin, y, W - margin, y)
  y += 20

  // ── Date / Doc ID ──
  doc.setTextColor(100, 116, 139)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  const docId = `DOC-${Date.now().toString().slice(-8)}`
  doc.text(`Document #: ${docId}`, margin, y)
  doc.text(`Date: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, W - margin, y, { align: 'right' })
  y += 25

  // ── Customer Info ──
  doc.setFillColor(248, 250, 252)
  doc.roundedRect(margin, y, W - margin * 2, 75, 4, 4, 'F')
  doc.setTextColor(30, 41, 59)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('CUSTOMER INFORMATION', margin + 12, y + 16)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.setTextColor(71, 85, 105)
  doc.text(`Name: ${customer.name || 'N/A'}`, margin + 12, y + 32)
  doc.text(`Address: ${customer.address || 'N/A'}`, margin + 12, y + 47)
  doc.text(`Phone: ${customer.phone || 'N/A'}`, margin + 12, y + 62)
  if (customer.email) {
    doc.text(`Email: ${customer.email}`, margin + 200, y + 47)
  }
  y += 95

  // ── Services table ──
  doc.setTextColor(30, 41, 59)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('SERVICES & PRICING', margin, y)
  y += 12

  // Table header
  doc.setFillColor(30, 58, 138)
  doc.rect(margin, y, W - margin * 2, 22, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(9)
  doc.text('Service', margin + 8, y + 15)
  doc.text('Qty', margin + 260, y + 15)
  doc.text('Unit Price', margin + 300, y + 15)
  doc.text('Total', W - margin - 8, y + 15, { align: 'right' })
  y += 22

  // Table rows
  selectedServices.forEach((item, i) => {
    const rowH = 30
    doc.setFillColor(i % 2 === 0 ? 255 : 248, i % 2 === 0 ? 255 : 250, i % 2 === 0 ? 255 : 252)
    doc.rect(margin, y, W - margin * 2, rowH, 'F')
    doc.setDrawColor(226, 232, 240)
    doc.setLineWidth(0.5)
    doc.line(margin, y + rowH, W - margin, y + rowH)
    doc.setTextColor(30, 41, 59)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.text(item.name, margin + 8, y + 12)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(100, 116, 139)
    const descLines = doc.splitTextToSize(item.description || '', 230)
    if (descLines[0]) doc.text(descLines[0].slice(0, 50), margin + 8, y + 23)
    doc.setTextColor(30, 41, 59)
    doc.text(String(item.qty || 1), margin + 265, y + 17)
    doc.text(`$${(item.price || 0).toLocaleString()}`, margin + 300, y + 17)
    const lineTotal = (item.price || 0) * (item.qty || 1)
    doc.setFont('helvetica', 'bold')
    doc.text(`$${lineTotal.toLocaleString()}`, W - margin - 8, y + 17, { align: 'right' })
    y += rowH
  })

  // Total row
  doc.setFillColor(30, 58, 138)
  doc.rect(margin, y, W - margin * 2, 28, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('TOTAL INVESTMENT', margin + 8, y + 18)
  doc.text(`$${totalPrice.toLocaleString()}`, W - margin - 8, y + 18, { align: 'right' })
  y += 48

  // ── Terms ──
  doc.setTextColor(71, 85, 105)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  doc.text('TERMS & CONDITIONS', margin, y)
  y += 10
  doc.setFont('helvetica', 'normal')
  const terms = [
    '1. This proposal is valid for 30 days from the date above.',
    '2. A 50% deposit is required upon contract signing. Remaining balance due upon completion.',
    '3. All work will be performed by licensed and insured professionals.',
    '4. Customer is responsible for ensuring clear access to work areas on scheduled dates.',
    '5. Any changes to scope of work must be agreed upon in writing by both parties.',
    '6. Warranty terms are as specified in the individual product/service documentation.',
  ]
  terms.forEach((t) => {
    doc.text(t, margin, y)
    y += 12
  })
  y += 10

  // ── Signature block ──
  if (docType === 'agreement') {
    doc.setDrawColor(226, 232, 240)
    doc.setLineWidth(1)
    doc.line(margin, y, margin, y + 60)

    doc.setTextColor(30, 41, 59)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.text('CUSTOMER SIGNATURE', margin, y - 5)

    if (signatureDataUrl) {
      doc.addImage(signatureDataUrl, 'PNG', margin, y, 200, 50)
    } else {
      doc.setDrawColor(100, 116, 139)
      doc.setLineWidth(0.8)
      doc.line(margin, y + 50, margin + 200, y + 50)
    }

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139)
    doc.text(customer.name || '________________________', margin, y + 62)
    doc.text(new Date().toLocaleDateString(), margin + 150, y + 62)

    // Company signature
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9)
    doc.setTextColor(30, 41, 59)
    doc.text('COMPANY REPRESENTATIVE', W - margin - 200, y - 5)
    doc.setDrawColor(100, 116, 139)
    doc.setLineWidth(0.8)
    doc.line(W - margin - 200, y + 50, W - margin, y + 50)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.setTextColor(100, 116, 139)
    doc.text('Authorized Signature', W - margin - 200, y + 62)
    y += 80
  }

  // ── Footer ──
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFillColor(248, 250, 252)
    doc.rect(0, doc.internal.pageSize.getHeight() - 30, W, 30, 'F')
    doc.setTextColor(148, 163, 184)
    doc.setFontSize(8)
    doc.text(
      `${company.name} · ${company.address || ''} · ${company.phone || ''} · Page ${i} of ${pageCount}`,
      W / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    )
  }

  return doc
}

// ── Document Builder Modal ────────────────────────────────────────────────────
function BuilderModal({ preselectedCustomerId, onClose }) {
  const customers = useStore((s) => s.customers)
  const services = useStore((s) => s.services)
  const companyInfo = useStore((s) => s.companyInfo)
  const addDocument = useStore((s) => s.addDocument)

  const [step, setStep] = useState(1) // 1=config, 2=preview, 3=sign
  const [customerId, setCustomerId] = useState(preselectedCustomerId || '')
  const [docType, setDocType] = useState('proposal')
  const [selectedServices, setSelectedServices] = useState([])
  const [showSig, setShowSig] = useState(false)
  const [signatureDataUrl, setSignatureDataUrl] = useState(null)
  const [generating, setGenerating] = useState(false)

  const customer = customers.find((c) => c.id === customerId)
  const totalPrice = selectedServices.reduce((sum, s) => sum + (s.price || 0) * (s.qty || 1), 0)

  const toggleService = (svc) => {
    setSelectedServices((prev) => {
      const exists = prev.find((s) => s.id === svc.id)
      if (exists) return prev.filter((s) => s.id !== svc.id)
      return [...prev, { ...svc, qty: 1 }]
    })
  }

  const setQty = (id, qty) => {
    setSelectedServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, qty: Math.max(1, parseInt(qty) || 1) } : s))
    )
  }

  const handleGenerate = async (withSig = false) => {
    setGenerating(true)
    try {
      const pdf = await generatePDF({
        company: companyInfo,
        customer,
        selectedServices,
        totalPrice,
        signatureDataUrl: withSig ? signatureDataUrl : null,
        docType,
      })
      const filename = `${docType}-${customer?.name?.replace(/\s+/g, '-') || 'customer'}-${Date.now()}.pdf`
      pdf.save(filename)

      addDocument({
        type: docType,
        customerId,
        customerName: customer?.name || 'Unknown',
        services: selectedServices.map((s) => s.name),
        total: totalPrice,
        signed: !!signatureDataUrl,
        filename,
      })
      onClose()
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" />
            <h2 className="font-semibold text-slate-800">Create Document</h2>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg">
            <X className="w-4 h-4 text-slate-500" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Doc type */}
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Document Type</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: 'proposal', label: '📄 Service Proposal', desc: 'Quote / estimate' },
                { value: 'agreement', label: '✍️ Service Agreement', desc: 'Binding contract' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDocType(opt.value)}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    docType === opt.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="font-medium text-sm text-slate-800">{opt.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Customer select */}
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Customer *</label>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a customer...</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name || 'Unnamed'} — {c.address || 'No address'}
                </option>
              ))}
            </select>
          </div>

          {/* Services selection */}
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
              Services to Include *
            </label>
            {services.length === 0 ? (
              <p className="text-sm text-slate-400 italic">
                No services configured. Go to the Services tab to add some.
              </p>
            ) : (
              <div className="space-y-2">
                {services.map((svc) => {
                  const selected = selectedServices.find((s) => s.id === svc.id)
                  return (
                    <div
                      key={svc.id}
                      className={`border rounded-xl p-3 transition-all ${
                        selected ? 'border-blue-300 bg-blue-50' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={!!selected}
                          onChange={() => toggleService(svc)}
                          className="w-4 h-4 rounded accent-blue-600"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-slate-800">{svc.name}</div>
                          <div className="text-xs text-slate-500">${svc.price?.toLocaleString()} per {svc.unit}</div>
                        </div>
                        {selected && (
                          <div className="flex items-center gap-2">
                            <label className="text-xs text-slate-500">Qty:</label>
                            <input
                              type="number"
                              min="1"
                              value={selected.qty}
                              onChange={(e) => setQty(svc.id, e.target.value)}
                              className="w-16 px-2 py-1 border border-slate-200 rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <span className="text-sm font-semibold text-green-700">
                              ${((svc.price || 0) * selected.qty).toLocaleString()}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {selectedServices.length > 0 && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center justify-between">
                <span className="text-sm font-semibold text-green-800">Total</span>
                <span className="text-lg font-bold text-green-700">${totalPrice.toLocaleString()}</span>
              </div>
            )}
          </div>

          {/* Signature section for agreements */}
          {docType === 'agreement' && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <PenLine className="w-4 h-4 text-amber-600" />
                <span className="text-sm font-semibold text-amber-800">Digital Signature</span>
              </div>
              {signatureDataUrl ? (
                <div className="space-y-2">
                  <img src={signatureDataUrl} alt="Signature" className="h-16 border rounded-lg bg-white p-1" />
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-700 font-medium">Signed</span>
                    <button
                      onClick={() => setSignatureDataUrl(null)}
                      className="ml-2 text-xs text-red-500 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowSig(true)}
                  className="flex items-center gap-2 px-3 py-2 bg-amber-600 text-white text-sm rounded-lg hover:bg-amber-700 transition-colors"
                >
                  <PenLine className="w-4 h-4" /> Capture Customer Signature
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-5 py-4 border-t bg-slate-50 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200 rounded-lg">
            Cancel
          </button>
          <button
            onClick={() => handleGenerate(false)}
            disabled={!customerId || selectedServices.length === 0 || generating}
            className="flex items-center gap-1.5 px-4 py-2 border border-blue-600 text-blue-600 text-sm rounded-lg hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Download className="w-4 h-4" />
            {generating ? 'Generating...' : 'Download PDF'}
          </button>
        </div>
      </div>

      {showSig && (
        <SignatureModal
          signerName={customer?.name}
          onSign={(dataUrl) => {
            setSignatureDataUrl(dataUrl)
            setShowSig(false)
          }}
          onCancel={() => setShowSig(false)}
        />
      )}
    </div>
  )
}

// ── Main Documents View ───────────────────────────────────────────────────────
export default function DocumentsView() {
  const documents = useStore((s) => s.documents)
  const deleteDocument = useStore((s) => s.deleteDocument)
  const selectedCustomerId = useStore((s) => s.selectedCustomerId)
  const [showBuilder, setShowBuilder] = useState(!!selectedCustomerId)

  return (
    <div className="h-full overflow-y-auto bg-slate-50 p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Documents</h1>
            <p className="text-slate-500 text-sm mt-1">Generate proposals and service agreements</p>
          </div>
          <button
            onClick={() => setShowBuilder(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> New Document
          </button>
        </div>

        {documents.length === 0 ? (
          <div className="bg-white rounded-2xl p-16 text-center border border-slate-200 shadow-sm">
            <FileText className="w-14 h-14 mx-auto mb-4 text-slate-200" />
            <h3 className="text-slate-600 font-medium mb-1">No documents yet</h3>
            <p className="text-slate-400 text-sm">Create your first proposal or service agreement</p>
            <button
              onClick={() => setShowBuilder(true)}
              className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-xl hover:bg-blue-700 mx-auto"
            >
              <Plus className="w-4 h-4" /> Create Document
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {[...documents].reverse().map((doc) => (
              <div key={doc.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 flex items-center gap-4">
                <div className={`p-3 rounded-xl flex-shrink-0 ${doc.signed ? 'bg-green-50' : 'bg-blue-50'}`}>
                  <FileText className={`w-5 h-5 ${doc.signed ? 'text-green-600' : 'text-blue-600'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-800 capitalize">{doc.type}</span>
                    {doc.signed && (
                      <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Signed
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-slate-600 mt-0.5">
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {doc.customerName}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3 h-3" /> ${(doc.total || 0).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(doc.createdAt).toLocaleDateString()}
                    </span>
                    <span>{doc.services?.join(', ') || 'No services'}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (confirm('Delete this document?')) deleteDocument(doc.id)
                  }}
                  className="p-2 hover:bg-red-50 rounded-lg text-red-400 transition-colors flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showBuilder && (
        <BuilderModal
          preselectedCustomerId={selectedCustomerId}
          onClose={() => setShowBuilder(false)}
        />
      )}
    </div>
  )
}
