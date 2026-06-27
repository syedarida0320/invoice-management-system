import { useRef } from 'react'
import { X, Download } from 'lucide-react'
import { InvoicePreview } from './InvoiceForm'

export default function InvoiceViewer({ invoice, onClose }) {
  const previewRef = useRef(null)

  const handlePrint = () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const invoiceEl = previewRef.current
    if (!invoiceEl) return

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
        <title>Invoice ${invoice.invoiceNumber}</title>
        <style>${styles}</style>
        <style>
          @page { margin: 15mm; size: A4; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        </style>
      </head>
      <body style="margin:0;padding:20px;background:#fff;font-family:system-ui,sans-serif;">
        ${invoiceEl.innerHTML}
        <script>window.onload=function(){window.print();window.close()}<\/script>
      </body>
      </html>
    `)
    printWindow.document.close()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-6 pb-6 sm:pt-10 overflow-y-auto bg-black/40 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-3xl mx-4 rounded-2xl bg-white dark:bg-[#14151f] border border-gray-200 dark:border-gray-700/30 shadow-2xl animate-[fadeIn_0.3s_ease-out]" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700/30">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 m-0">Invoice {invoice.invoiceNumber}</h2>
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
            seller={invoice.seller}
            buyer={invoice.buyer}
            items={invoice.items}
            taxRate={invoice.taxRate}
            discount={invoice.discount}
            notes={invoice.notes}
            invoiceNum={invoice.invoiceNumber}
            today={invoice.issueDate}
            dueDate={invoice.dueDate}
            subtotal={invoice.subtotal}
            taxAmount={invoice.taxAmount}
            total={invoice.total}
          />
        </div>
      </div>
    </div>
  )
}
