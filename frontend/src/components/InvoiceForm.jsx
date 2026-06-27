import { useState, useRef, useEffect } from 'react'
import { X, Plus, Trash2, Download, FileText, User, Hash, ArrowLeft } from 'lucide-react'

function generateInvoiceNumber() {
  const num = Math.floor(1000 + Math.random() * 9000)
  return `INV-${Date.now().toString(36).toUpperCase()}-${num}`
}

function formatDate(date) {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const emptyItem = { name: '', description: '', quantity: 1, rate: 0 }

export default function InvoiceForm({ onClose, token }) {
  const [step, setStep] = useState('form')
  const [saving, setSaving] = useState(false)
  const invoiceNum = useRef(generateInvoiceNumber())
  const today = formatDate(new Date())
  const dueDate = formatDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000))
  const previewRef = useRef(null)

  const [form, setForm] = useState({
    seller: { name: '', address: '', email: '', phone: '' },
    buyer: { name: '', address: '', email: '', phone: '' },
    items: [{ ...emptyItem }],
    taxRate: 10,
    discount: 0,
    notes: '',
  })

  const updateItem = (index, field, value) => {
    setForm(prev => {
      const items = [...prev.items]
      if (field === 'quantity') {
        items[index] = { ...items[index], [field]: Math.max(1, Number(value) || 1) }
      } else if (field === 'rate') {
        items[index] = { ...items[index], [field]: Math.max(0, Number(value) || 0) }
      } else {
        items[index] = { ...items[index], [field]: value }
      }
      return { ...prev, items }
    })
  }

  const addItem = () => {
    setForm(prev => ({ ...prev, items: [...prev.items, { ...emptyItem }] }))
  }

  const removeItem = (index) => {
    if (form.items.length === 1) return
    setForm(prev => ({ ...prev, items: prev.items.filter((_, i) => i !== index) }))
  }

  const rawSubtotal = form.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0)
  const rawTax = rawSubtotal * (form.taxRate / 100)
  const subtotal = Math.round(rawSubtotal * 100) / 100
  const taxAmount = Math.round(rawTax * 100) / 100
  const total = Math.round((subtotal + taxAmount - (form.discount || 0)) * 100) / 100

  const handleGenerate = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const items = form.items.map(item => ({
        ...item,
        rate: Math.round(item.rate * 100) / 100,
      }))

      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          invoiceNumber: invoiceNum.current,
          seller: form.seller,
          buyer: form.buyer,
          items,
          taxRate: form.taxRate,
          discount: Math.round((form.discount || 0) * 100) / 100,
          notes: form.notes,
          subtotal,
          taxAmount,
          total,
          issueDate: today,
          dueDate,
        }),
      })

      if (!res.ok) throw new Error('Failed to save invoice')

      setStep('preview')
    } catch {
      alert('Failed to save invoice. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handlePrint = () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const invoice = previewRef.current
    if (!invoice) return

    const styles = Array.from(document.styleSheets)
      .map(sheet => {
        try {
          return Array.from(sheet.cssRules || []).map(r => r.cssText).join('')
        } catch { return '' }
      })
      .join('')

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${invoiceNum.current}</title>
        <style>${styles}</style>
        <style>
          @page { margin: 15mm; size: A4; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .no-print { display: none !important; }
          .print-only { display: block !important; }
        </style>
      </head>
      <body style="margin:0;padding:20px;background:#fff;font-family:system-ui,sans-serif;">
        ${invoice.innerHTML}
        <script>window.onload=function(){window.print();window.close()}<\/script>
      </body>
      </html>
    `)
    printWindow.document.close()
  }

  if (step === 'form') {
    return (
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-6 pb-6 sm:pt-10 overflow-y-auto bg-black/40 backdrop-blur-sm" onClick={onClose}>
        <div className="relative w-full max-w-3xl mx-4 rounded-2xl bg-white dark:bg-[#14151f] border border-gray-200 dark:border-gray-700/30 shadow-2xl animate-[fadeIn_0.3s_ease-out]" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700/30">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-md shadow-purple-500/20">
                <FileText className="text-white" size={18} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 m-0">Create Invoice</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 m-0 mt-0.5">Fill in the details to generate a professional invoice</p>
              </div>
            </div>
            <button onClick={onClose} className="size-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer bg-transparent border-none">
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleGenerate} className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">


              <Section icon={User} title="Seller Details" gradient="from-blue-500 to-cyan-500" shadow="shadow-blue-500/20">
                <Field label="Seller Name" placeholder="John Doe" value={form.seller.name} onChange={v => setForm(prev => ({ ...prev, seller: { ...prev.seller, name: v } }))} />
                <Field label="Address" placeholder="456 Seller St, City" value={form.seller.address} onChange={v => setForm(prev => ({ ...prev, seller: { ...prev.seller, address: v } }))} />
                <Field label="Email" type="email" placeholder="john@acme.com" value={form.seller.email} onChange={v => setForm(prev => ({ ...prev, seller: { ...prev.seller, email: v } }))} />
                <Field label="Phone" placeholder="+1 234 567 891" value={form.seller.phone} onChange={v => setForm(prev => ({ ...prev, seller: { ...prev.seller, phone: v } }))} />
              </Section>

              <Section icon={User} title="Buyer Details" gradient="from-emerald-500 to-green-500" shadow="shadow-emerald-500/20">
                <Field label="Buyer Name" placeholder="Jane Smith" value={form.buyer.name} onChange={v => setForm(prev => ({ ...prev, buyer: { ...prev.buyer, name: v } }))} />
                <Field label="Address" placeholder="789 Buyer St, City" value={form.buyer.address} onChange={v => setForm(prev => ({ ...prev, buyer: { ...prev.buyer, address: v } }))} />
                <Field label="Email" type="email" placeholder="jane@client.com" value={form.buyer.email} onChange={v => setForm(prev => ({ ...prev, buyer: { ...prev.buyer, email: v } }))} />
                <Field label="Phone" placeholder="+1 234 567 892" value={form.buyer.phone} onChange={v => setForm(prev => ({ ...prev, buyer: { ...prev.buyer, phone: v } }))} />
              </Section>

              <Section icon={Hash} title="Invoice Info" gradient="from-orange-500 to-amber-500" shadow="shadow-orange-500/20">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Invoice Number</label>
                  <div className="px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 text-sm font-mono text-gray-700 dark:text-gray-300">
                    {invoiceNum.current}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Issue Date</label>
                  <div className="px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300">
                    {today}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Due Date</label>
                  <div className="px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300">
                    {dueDate}
                  </div>
                </div>
                <Field label="Notes (optional)" placeholder="Payment terms, thank you note..." value={form.notes} onChange={v => setForm(prev => ({ ...prev, notes: v }))} textarea />
              </Section>
            </div>

            <div className="rounded-xl border border-gray-200 dark:border-gray-700/30 bg-gray-50/50 dark:bg-gray-900/30 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 m-0">Invoice Items</h3>
                <button type="button" onClick={addItem} className="flex items-center gap-1.5 text-xs font-medium text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 bg-transparent border-none cursor-pointer transition-colors">
                  <Plus size={14} /> Add Item
                </button>
              </div>
              <div className="space-y-3">
                {form.items.map((item, i) => (
                  <div key={i} className="rounded-lg border border-gray-200 dark:border-gray-700/50 bg-white dark:bg-gray-800/30 p-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <textarea
                        value={item.name}
                        onChange={e => updateItem(i, 'name', e.target.value)}
                        placeholder="Item name"
                        rows={1}
                        className="flex-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-medium text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all resize-none"
                      />
                      <button type="button" onClick={() => removeItem(i)} disabled={form.items.length === 1} className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-30 disabled:cursor-not-allowed bg-transparent border-none transition-colors cursor-pointer flex-shrink-0">
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <textarea
                      value={item.description}
                      onChange={e => updateItem(i, 'description', e.target.value)}
                      placeholder="Item description (optional)..."
                      rows={3}
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all resize-none mb-2"
                    />
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                        Qty
                        <input
                          type="number" min="1"
                          value={item.quantity}
                          onChange={e => updateItem(i, 'quantity', e.target.value)}
                          className="w-16 px-2 py-1.5 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-gray-200 text-right focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                        Rate
                        <input
                          type="number" min="0" step="0.01"
                          value={item.rate}
                          onChange={e => updateItem(i, 'rate', e.target.value)}
                          className="w-20 px-2 py-1.5 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-gray-200 text-right focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
                        />
                      </label>
                      <div className="ml-auto text-right">
                        <p className="text-xs text-gray-400 dark:text-gray-500">Amount</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">${(item.quantity * item.rate).toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700/30">
                <div className="flex items-center gap-4 text-sm flex-wrap">
                  <label className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                    Tax %
                    <input type="number" value={form.taxRate} onChange={e => setForm(prev => ({ ...prev, taxRate: Math.max(0, Number(e.target.value) || 0) }))} className="w-16 px-2 py-1 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-gray-200 text-right focus:outline-none focus:ring-2 focus:ring-purple-500/40" />
                  </label>
                  <label className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                    Discount $
                    <input type="number" value={form.discount} onChange={e => setForm(prev => ({ ...prev, discount: Math.max(0, Number(e.target.value) || 0) }))} className="w-20 px-2 py-1 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-gray-200 text-right focus:outline-none focus:ring-2 focus:ring-purple-500/40" />
                  </label>
                </div>
                <div className="sm:ml-auto text-right text-sm space-y-1">
                  <div className="flex justify-between gap-8 text-gray-500 dark:text-gray-400">
                    <span>Subtotal</span>
                    <span className="font-medium text-gray-700 dark:text-gray-300">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between gap-8 text-gray-500 dark:text-gray-400">
                    <span>Tax ({form.taxRate}%)</span>
                    <span className="font-medium text-gray-700 dark:text-gray-300">${taxAmount.toFixed(2)}</span>
                  </div>
                  {form.discount > 0 && (
                    <div className="flex justify-between gap-8 text-gray-500 dark:text-gray-400">
                      <span>Discount</span>
                      <span className="font-medium text-red-500">-${Number(form.discount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-8 text-base border-t border-gray-200 dark:border-gray-700 pt-1 mt-1">
                    <span className="font-semibold text-gray-800 dark:text-gray-100">Total</span>
                    <span className="font-bold text-gray-900 dark:text-white">${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 bg-transparent cursor-pointer transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-sm font-semibold shadow-md shadow-purple-500/20 border-none cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0">
                <span className="flex items-center gap-2">
                  {saving ? (
                    <svg className="animate-spin size-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <FileText size={16} />
                  )}
                  {saving ? 'Saving...' : 'Generate Invoice'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-6 pb-6 sm:pt-10 overflow-y-auto bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-3xl mx-4 rounded-2xl bg-white dark:bg-[#14151f] border border-gray-200 dark:border-gray-700/30 shadow-2xl animate-[fadeIn_0.3s_ease-out]" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700/30">
          <div className="flex items-center gap-3">
            <button onClick={() => setStep('form')} className="size-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer bg-transparent border-none">
              <ArrowLeft size={18} />
            </button>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 m-0">Invoice Preview</h2>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-sm font-semibold shadow-md shadow-purple-500/20 border-none cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5">
              <Download size={16} />
              Download PDF
            </button>
            <button onClick={onClose} className="size-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer bg-transparent border-none">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8" ref={previewRef}>
          <InvoicePreview
            seller={form.seller}
            buyer={form.buyer}
            items={form.items}
            taxRate={form.taxRate}
            discount={form.discount}
            notes={form.notes}
            invoiceNum={invoiceNum.current}
            today={today}
            dueDate={dueDate}
            subtotal={subtotal}
            taxAmount={taxAmount}
            total={total}
          />
        </div>
      </div>
    </div>
  )
}

function Field({ label, placeholder, value, onChange, type = 'text', textarea }) {
  const cls = "w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all"
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</label>
      {textarea ? (
        <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={2} className={`${cls} resize-none`} />
      ) : (
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={cls} />
      )}
    </div>
  )
}

function Section({ icon: Icon, title, gradient, shadow, children }) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700/30 p-4 bg-white dark:bg-gray-900/20">
      <div className="flex items-center gap-2 mb-3">
        <div className={`size-7 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center shadow-sm ${shadow}`}>
          <Icon className="text-white" size={14} />
        </div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 m-0">{title}</h3>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  )
}

export function InvoicePreview({ seller, buyer, items, taxRate, discount, notes, invoiceNum, today, dueDate, subtotal, taxAmount, total }) {
  return (
    <div className="bg-white text-gray-900 font-sans max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between pb-6 border-b-2 border-gray-100">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 m-0 tracking-tight">INVOICE</h1>
          <p className="text-sm text-gray-500 mt-1 m-0 font-medium">{invoiceNum}</p>
        </div>
        <div className="text-right">
          {seller.name && <p className="text-lg font-semibold text-gray-900 m-0">{seller.name}</p>}
          {seller.address && <p className="text-sm text-gray-500 m-0">{seller.address}</p>}
          {seller.email && <p className="text-sm text-gray-500 m-0">{seller.email}</p>}
        </div>
      </div>

      {/* Dates & Parties */}
      <div className="grid grid-cols-2 gap-6 py-6">
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Issued</p>
          <p className="text-sm text-gray-800 m-0">{today}</p>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-3 mb-2">Due</p>
          <p className="text-sm text-gray-800 m-0">{dueDate}</p>
        </div>
        <div className="text-right">
          <div className="mb-3">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">From</p>
            <p className="text-sm font-medium text-gray-800 m-0">{seller.name || '—'}</p>
            {seller.address && <p className="text-sm text-gray-500 m-0">{seller.address}</p>}
            {seller.email && <p className="text-sm text-gray-500 m-0">{seller.email}</p>}
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">To</p>
            <p className="text-sm font-medium text-gray-800 m-0">{buyer.name || '—'}</p>
            {buyer.address && <p className="text-sm text-gray-500 m-0">{buyer.address}</p>}
            {buyer.email && <p className="text-sm text-gray-500 m-0">{buyer.email}</p>}
          </div>
        </div>
      </div>

      {/* Items Table */}
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="bg-gray-50">
            <th className="text-left py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider">Item</th>
            <th className="text-right py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider w-20">Qty</th>
            <th className="text-right py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider w-28">Rate</th>
            <th className="text-right py-3 px-4 font-semibold text-gray-600 text-xs uppercase tracking-wider w-28">Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i} className="border-b border-gray-100">
              <td className="py-3 px-4">
                <p className="text-gray-800 font-medium m-0">{item.name || '—'}</p>
                {item.description && <p className="text-gray-400 text-xs mt-0.5 m-0">{item.description}</p>}
              </td>
              <td className="py-3 px-4 text-right text-gray-800">{item.quantity}</td>
              <td className="py-3 px-4 text-right text-gray-800">${item.rate.toFixed(2)}</td>
              <td className="py-3 px-4 text-right text-gray-800 font-medium">${(item.quantity * item.rate).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end pt-4">
        <div className="w-64 space-y-1.5 text-sm">
          <div className="flex justify-between py-1">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-medium text-gray-800">${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-gray-500">Tax ({taxRate}%)</span>
            <span className="font-medium text-gray-800">${taxAmount.toFixed(2)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between py-1">
              <span className="text-gray-500">Discount</span>
              <span className="font-medium text-red-500">-${Number(discount).toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between py-2 mt-2 border-t-2 border-gray-200">
            <span className="font-bold text-gray-900 text-base">Total</span>
            <span className="font-bold text-gray-900 text-lg">${total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {notes && (
        <div className="mt-6 pt-4 border-t border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Notes</p>
          <p className="text-sm text-gray-600 m-0 whitespace-pre-wrap">{notes}</p>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 pt-4 border-t border-gray-100 text-center">
        <p className="text-xs text-gray-400 m-0">Thank you for your business!</p>
      </div>
    </div>
  )
}
