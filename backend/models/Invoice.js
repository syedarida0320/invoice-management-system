import mongoose from 'mongoose'

const invoiceItemSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  description: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  rate: { type: Number, required: true, min: 0 },
}, { _id: false })

const invoiceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  invoiceNumber: {
    type: String,
    required: true,
  },
  seller: {
    name: { type: String, default: '' },
    address: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
  },
  buyer: {
    name: { type: String, default: '' },
    address: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
  },
  items: [invoiceItemSchema],
  taxRate: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  notes: { type: String, default: '' },
  subtotal: { type: Number, required: true },
  taxAmount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  issueDate: { type: String, required: true },
  dueDate: { type: String, required: true },
}, { timestamps: true })

export default mongoose.model('Invoice', invoiceSchema)
