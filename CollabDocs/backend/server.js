require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const http = require('http')
const { setupWSConnection } = require('y-websocket/bin/utils')
const WebSocket = require('ws')
const url = require('url')

// Import routes
const documentRoutes = require('./routes/documents')

const app = express()
const server = http.createServer(app)

// Middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// CORS middleware (basic version)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') {
    res.sendStatus(200)
  } else {
    next()
  }
})

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/collabdocs'
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err))

// API Routes
app.use('/api/documents', documentRoutes)
app.get('/', (req, res) => res.send('CollabDoc backend running'))

// WebSocket setup
const wss = new WebSocket.Server({ noServer: true })

server.on('upgrade', (request, socket, head) => {
  const pathname = url.parse(request.url).pathname
  // Accept /yjs and any subpath like /yjs/<docId>
  if (pathname && pathname.startsWith('/yjs')) {
    wss.handleUpgrade(request, socket, head, ws => {
      setupWSConnection(ws, request)
    })
  } else {
    socket.destroy()
  }
})

const PORT = process.env.PORT || 1234

server.listen(PORT, () => {
  console.log(`Server listening on ${PORT}`)
  console.log(`Yjs websocket endpoint ws://localhost:${PORT}/yjs`)
  console.log(`API endpoint http://localhost:${PORT}/api`)
})