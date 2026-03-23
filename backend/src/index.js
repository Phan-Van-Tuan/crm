import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { createServer } from 'http'
import { Server } from 'socket.io'
import { connectDB } from './config/db.js'
import { connectRedis } from './config/redis.js'
import authRoutes from './routes/auth.routes.js'
import customerRoutes from './routes/customer.routes.js'
import interactionRoutes from './routes/interaction.routes.js'
import contractRoutes from './routes/contract.routes.js'
import ticketRoutes from './routes/ticket.routes.js'
import locationRoutes from './routes/location.routes.js'
import reportRoutes from './routes/report.routes.js'
import { errorHandler } from './middleware/errorHandler.js'


const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: { origin: '*' },
})

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/customers', customerRoutes)
app.use('/api/interactions', interactionRoutes)
app.use('/api/contracts', contractRoutes)
app.use('/api/tickets', ticketRoutes)
app.use('/api/locations', locationRoutes)
app.use('/api/reports', reportRoutes)


// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', timestamp: new Date() }))

// Error handler (must be last)
app.use(errorHandler)

// Socket.io
io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`)
  socket.on('disconnect', () => console.log(`Socket disconnected: ${socket.id}`))
})

const PORT = process.env.PORT || 5000
httpServer.listen(PORT, async () => {
  await connectDB()
  // await connectRedis()
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})

export { io }
