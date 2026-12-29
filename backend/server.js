import express from 'express'
import dotenv from 'dotenv'
import { MongoClient, ObjectId } from 'mongodb'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { authRoutes, requireAuth } from './auth.js' // Import auth routes

dotenv.config({ path: new URL('.env', import.meta.url) }) // Must be first!

const dbname = 'passop'
const URI = process.env.MONGODB_URI

if (!URI) {
  console.error('Error: MONGODB_URI is not defined.')
  process.exit(1)
}

const port = process.env.PORT || 3000
const client = new MongoClient(URI) 

await client.connect()
console.log('Connected to MongoDB')
const app = express()
app.use(express.json())

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}))
app.use(cookieParser())

authRoutes(app, client) // Set up auth routes with app & client



// Test route
app.get('/api/test', (req, res) => {
  res.send({ status: 'Backend is working!' })
})

// Get all passwords for the logged-in user
app.get('/', requireAuth, async (req, res) => {
  try {
    const db = client.db(dbname)
    const collection = db.collection('passwords')
    const findResult = await collection.find({ userId: req.userId }).toArray()
    res.json(findResult)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Add a password for the logged-in user
app.post('/', requireAuth, async (req, res) => {
  try {
    const { site, username, password } = req.body
    if (!site || !username || !password) {
      return res.status(400).json({ success: false, message: 'All fields are required' })
    }

    const db = client.db(dbname)
    const collection = db.collection('passwords')
    const result = await collection.insertOne({
      site,
      username,
      password,
      userId: req.userId
    })
    res.status(201).json({ success: true, result })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete a password belonging to the logged-in user
app.delete('/', requireAuth, async (req, res) => {
  try {
    const { _id } = req.body
    if (!_id || !ObjectId.isValid(_id)) {
      return res.status(400).json({ success: false, message: 'Invalid password id' })
    }

    const db = client.db(dbname)
    const collection = db.collection('passwords')
    const result = await collection.deleteOne({
      _id: new ObjectId(_id),
      userId: req.userId
    })

    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Password not found' })
    }

    res.json({ success: true, result })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})