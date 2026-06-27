import PDFDocument from 'pdfkit'

export function generateInvoicePDF(invoice) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' })
    const buffers = []
    doc.on('data', chunk => buffers.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(buffers)))
    doc.on('error', reject)

  const pageWidth = doc.page.width - 100
  const primary = '#7c3aed'
  const gray = '#6b7280'
  const dark = '#1f2937'

  doc.fontSize(28).font('Helvetica-Bold').fillColor(primary).text('INVOICE', 50, 50)
  doc.fontSize(10).font('Helvetica').fillColor(gray).text(invoice.invoiceNumber, 50, 82)

  const topRightY = 50
  if (invoice.seller?.name) {
    doc.fontSize(11).font('Helvetica-Bold').fillColor(dark).text(invoice.seller.name, 50, topRightY, { align: 'right', width: pageWidth })
    let sy = topRightY + 16
    if (invoice.seller?.address) { doc.fontSize(9).font('Helvetica').fillColor(gray).text(invoice.seller.address, 50, sy, { align: 'right', width: pageWidth }); sy += 14 }
    if (invoice.seller?.email) { doc.fontSize(9).font('Helvetica').fillColor(gray).text(invoice.seller.email, 50, sy, { align: 'right', width: pageWidth }); sy += 14 }
  }

  doc.moveTo(50, 120).lineTo(545, 120).stroke('#e5e7eb')

  doc.fontSize(9).font('Helvetica-Bold').fillColor(gray).text('Issued', 50, 135)
  doc.fontSize(10).font('Helvetica').fillColor(dark).text(invoice.issueDate, 50, 150)

  doc.fontSize(9).font('Helvetica-Bold').fillColor(gray).text('Due', 50, 170)
  doc.fontSize(10).font('Helvetica').fillColor(dark).text(invoice.dueDate, 50, 185)

  doc.fontSize(9).font('Helvetica-Bold').fillColor(gray).text('From', 350, 135)
  doc.fontSize(10).font('Helvetica-Bold').fillColor(dark).text(invoice.seller?.name || '—', 350, 150)
  if (invoice.seller?.address) doc.fontSize(9).font('Helvetica').fillColor(gray).text(invoice.seller.address, 350, 166)
  if (invoice.seller?.email) doc.fontSize(9).font('Helvetica').fillColor(gray).text(invoice.seller.email, 350, 182)

  doc.fontSize(9).font('Helvetica-Bold').fillColor(gray).text('To', 350, 202)
  doc.fontSize(10).font('Helvetica-Bold').fillColor(dark).text(invoice.buyer?.name || '—', 350, 217)
  if (invoice.buyer?.address) doc.fontSize(9).font('Helvetica').fillColor(gray).text(invoice.buyer.address, 350, 233)
  if (invoice.buyer?.email) doc.fontSize(9).font('Helvetica').fillColor(gray).text(invoice.buyer.email, 350, 249)

  const tableTop = doc.y + 30 > 280 ? doc.y + 30 : 280
  doc.moveTo(50, tableTop - 8).lineTo(545, tableTop - 8).stroke('#e5e7eb')

  const colX = [50, 300, 400, 490]
  const colWidths = [250, 100, 90, 55]

  doc.fontSize(9).font('Helvetica-Bold').fillColor(gray)
  doc.text('Item', colX[0], tableTop)
  doc.text('Qty', colX[1], tableTop, { align: 'right', width: colWidths[1] })
  doc.text('Rate', colX[2], tableTop, { align: 'right', width: colWidths[2] })
  doc.text('Amount', colX[3], tableTop, { align: 'right', width: colWidths[3] })

  doc.moveTo(50, tableTop + 16).lineTo(545, tableTop + 16).stroke('#e5e7eb')

  let y = tableTop + 26
  for (const item of invoice.items) {
    doc.fontSize(10).font('Helvetica-Bold').fillColor(dark)
    doc.text(item.name || '—', colX[0], y)

    if (item.description) {
      doc.fontSize(8).font('Helvetica').fillColor(gray)
      doc.text(item.description, colX[0], y + 13)
    }

    const itemY = item.description ? y + 28 : y
    const amount = (item.quantity * item.rate).toFixed(2)

    doc.fontSize(10).font('Helvetica').fillColor(dark)
    doc.text(String(item.quantity), colX[1], itemY, { align: 'right', width: colWidths[1] })
    doc.text(`$${item.rate.toFixed(2)}`, colX[2], itemY, { align: 'right', width: colWidths[2] })
    doc.text(`$${amount}`, colX[3], itemY, { align: 'right', width: colWidths[3] })

    const rowH = item.description ? 40 : 22
    y += rowH
  }

  doc.moveTo(350, y).lineTo(545, y).stroke('#e5e7eb')
  y += 10

  const totalsX = 350
  const totalsValX = 480

  doc.fontSize(10).font('Helvetica').fillColor(gray)
  doc.text('Subtotal', totalsX, y)
  doc.text(`$${invoice.subtotal.toFixed(2)}`, totalsValX, y, { align: 'right' })

  y += 18
  doc.text(`Tax (${invoice.taxRate}%)`, totalsX, y)
  doc.text(`$${invoice.taxAmount.toFixed(2)}`, totalsValX, y, { align: 'right' })

  y += 18
  if (invoice.discount > 0) {
    doc.fillColor('#ef4444')
    doc.text('Discount', totalsX, y)
    doc.text(`-$${Number(invoice.discount).toFixed(2)}`, totalsValX, y, { align: 'right' })
    y += 18
    doc.fillColor(gray)
  }

  doc.moveTo(350, y).lineTo(545, y).stroke('#e5e7eb')
  y += 10

  doc.fontSize(12).font('Helvetica-Bold').fillColor(dark)
  doc.text('Total', totalsX, y)
  doc.text(`$${invoice.total.toFixed(2)}`, totalsValX, y, { align: 'right' })

  y += 30
  if (invoice.notes) {
    doc.moveTo(50, y).lineTo(545, y).stroke('#e5e7eb')
    y += 10
    doc.fontSize(9).font('Helvetica-Bold').fillColor(gray).text('Notes', 50, y)
    doc.fontSize(9).font('Helvetica').fillColor(gray).text(invoice.notes, 50, y + 14)
  }

  doc.end()
  })
}
