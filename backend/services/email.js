import nodemailer from 'nodemailer'
import ejs from 'ejs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  requireTLS: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export async function sendWelcomeEmail(to, name) {
  if (!process.env.SMTP_HOST) {
    console.warn('SMTP not configured — skipping welcome email')
    return
  }

  try {
    const html = await ejs.renderFile(join(__dirname, '..', 'emails', 'welcome.ejs'), { name, appUrl: process.env.APP_URL })

    await transporter.sendMail({
      from: `"${process.env.SMTP_FROM_NAME}" <${process.env.SMTP_FROM_ADDRESS}>`,
      to,
      subject: 'Welcome to Our Platform!',
      html,
    })

    console.log(`Welcome email sent to ${to}`)
  } catch (err) {
    console.error('Failed to send welcome email:', err)
  }
}

export async function sendInvoiceEmail(to, invoice, pdfBuffer) {
  if (!process.env.SMTP_HOST) {
    console.warn('SMTP not configured — skipping invoice email')
    return
  }

  try {
    const html = await ejs.renderFile(join(__dirname, '..', 'emails', 'invoice.ejs'), {
      invoiceNumber: invoice.invoiceNumber,
      sellerName: invoice.seller?.name || 'Seller',
      buyerName: invoice.buyer?.name || 'Valued Customer',
      total: invoice.total,
      issueDate: invoice.issueDate,
      dueDate: invoice.dueDate,
      appUrl: process.env.APP_URL,
    })

    await transporter.sendMail({
      from: `"${process.env.SMTP_FROM_NAME}" <${process.env.SMTP_FROM_ADDRESS}>`,
      to,
      subject: `Invoice ${invoice.invoiceNumber} from ${invoice.seller?.name || 'Our Platform'}`,
      html,
      attachments: [
        {
          filename: `invoice-${invoice.invoiceNumber}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ],
    })

    console.log(`Invoice email sent to ${to}`)
  } catch (err) {
    console.error('Failed to send invoice email:', err)
  }
}

export async function verifyTransporter() {
  if (!process.env.SMTP_HOST) return
  try {
    await transporter.verify()
    console.log('SMTP connection verified')
  } catch (err) {
    console.error('SMTP connection failed:', err.message)
  }
}
