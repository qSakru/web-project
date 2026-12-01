import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import errorHandler from './middleware/errorHandler.js'
import testRouter from './routes/testRouter.js'
import path from 'path'
import { fileURLToPath } from 'url'
import tmdbRouter from './routes/tmdbRouter.js'
import authRoutes from './routes/auth.js'
import groupRouter from './routes/groupRouter.js'
import reviewRoutes from './routes/reviewRoutes.js'
import listsRouter from "./routes/listsRouter.js"


const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.join(__dirname, '../dist')
const indexHtmlPath = path.join(distDir, 'index.html')

const port = process.env.PORT || 3000

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: false }))
app.use(cookieParser())

app.use("/api/", tmdbRouter)
app.use("/api/auth", authRoutes)
app.use('/api/tests', testRouter)
app.use('/api/groups', groupRouter)
app.use(express.static(distDir))
app.use('/api/reviews', reviewRoutes)
app.use("/api/lists", listsRouter)



// Health check endpoint for database connectivity
app.get('/api/health', async (req, res) => {
  try {
    const { pool } = await import('./models/db.js')
    await pool.query('SELECT 1')
    res.status(200).json({
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message,
      timestamp: new Date().toISOString()
    })
  }
})

// SPA fallback: ohjaa ei-API GET-pyynnöt Reactin index.html:ään
app.use((req, res, next) => {
  if (
    req.method !== 'GET' ||
    req.path === '/api' ||
    req.path.startsWith('/api/')
  ) {
    return next()
  }

  res.sendFile(indexHtmlPath, (err) => {
    if (err && !res.headersSent) {
      next()
    }
  })
})

app.use((req, res, next) => {
  const error = new Error('Not found')
  error.status = 404
  next(error)
})


app.use(errorHandler)

app.listen(port, () => {  
  console.log(`Server is running on http://localhost:${port}`)
  console.log('Backend hot reload is working!')
})