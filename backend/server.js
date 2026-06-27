import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { connectDB } from './config/db.js'
import { verifyTransporter } from './services/email.js'
import authRoutes from './routes/auth.js'
import dashboardRoutes from './routes/dashboard.js'
import profileRoutes from './routes/profile.js'
import invoiceRoutes from './routes/invoice.js'

const app = express()

app.use(cors())
app.use(express.json())

app.use('/uploads', express.static('uploads'))
app.use('/api/auth', authRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/invoices', invoiceRoutes)

const PORT = process.env.PORT || 5000

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
    verifyTransporter()
  })
})
