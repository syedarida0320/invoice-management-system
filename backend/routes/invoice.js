import { Router } from 'express'
import Invoice from '../models/Invoice.js'
import User from '../models/User.js'
import { authenticate } from '../middleware/auth.js'
import { generateInvoicePDF } from '../services/pdf.js'
import { sendInvoiceEmail } from '../services/email.js'

const router = Router()

router.post('/', authenticate, async (req, res) => {
  try {
    const {
      invoiceNumber, seller, buyer, items,
      taxRate, discount, notes,
      subtotal, taxAmount, total,
      issueDate, dueDate,
    } = req.body

    const invoice = await Invoice.create({
      user: req.userId,
      invoiceNumber,
      seller,
      buyer,
      items,
      taxRate,
      discount,
      notes,
      subtotal,
      taxAmount,
      total,
      issueDate,
      dueDate,
    })

    res.status(201).json({ message: 'Invoice saved', invoice })

    const pdfBuffer = await generateInvoicePDF(invoice)
    const user = await User.findById(req.userId).select('email')
    const to = buyer?.email || user?.email
    if (to) {
      sendInvoiceEmail(to, invoice, pdfBuffer)
    }
  } catch (err) {
    console.error('Invoice creation error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

router.get('/', authenticate, async (req, res) => {
  try {
    const invoices = await Invoice.find({ user: req.userId }).sort({ createdAt: -1 })
    res.json(invoices)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/:id/resend', authenticate, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, user: req.userId })
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' })
    }

    const pdfBuffer = await generateInvoicePDF(invoice)
    const user = await User.findById(req.userId).select('email')
    const to = invoice.buyer?.email || user?.email

    if (!to) {
      return res.status(400).json({ message: 'No recipient email available' })
    }

    await sendInvoiceEmail(to, invoice, pdfBuffer)
    res.json({ message: 'Invoice email resent' })
  } catch (err) {
    console.error('Resend error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
