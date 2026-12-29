import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

dotenv.config({ path: new URL('.env', import.meta.url) })

const jwt_secret = process.env.JWT_SECRET

export function requireAuth(req, res, next) {
  const token = req.cookies.token
  if (!token) {
    return res.status(401).json({ message: 'Not logged in' })
  }

  try {
    const decoded = jwt.verify(token, jwt_secret)
    req.userId = decoded.id
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid token' })
  }
}

export function authRoutes(app, client) {  // We'll pass app & client from server.js
  const dbname = 'passop'

  // Register
  app.post('/api/register', async (req, res) => {
    try {
      const { email, username, password } = req.body

      if (!email || !username || !password) {
        return res.status(400).json({ message: 'All fields are required' })
      }

      const db = client.db(dbname)
      const collection = db.collection('users')

      // Check if user already exists
      const existingUser = await collection.findOne({ email })
      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' })
      }

      const hashedPassword = bcrypt.hashSync(password, 10)

      const result = await collection.insertOne({
        email,
        username,
        password: hashedPassword,
        createdAt: new Date()
      })

      res.status(201).json({ success: true, message: 'User registered successfully' })

    } catch (err) {
      console.error(err)
      res.status(500).json({ message: 'Server error' })
    }
  })

  // Login
  app.post('/api/login', async (req, res) => {
    try {
      const { email, password } = req.body

      const db = client.db(dbname)
      const collection = db.collection('users')

      const user = await collection.findOne({ email })
      if (!user) return res.status(400).json({ message: 'User does not exist' })

      const isPasswordValid = bcrypt.compareSync(password, user.password)
      if (!isPasswordValid) return res.status(400).json({ message: 'Invalid password' })

      const token = jwt.sign({ id: user._id }, jwt_secret, { expiresIn: '1d' })

      res
        .cookie('token', token, {
          httpOnly: true,
          secure: false, // set true in production
          sameSite: 'lax',
          maxAge: 24 * 60 * 60 * 1000 // 1 day
        })
        .json({
          success: true,
          user: {
            id: user._id,
            email: user.email,
            username: user.username
          }
        })

    } catch (err) {
      console.error(err)
      res.status(500).json({ message: 'Server error' })
    }
  })

  app.post('/api/logout', (req, res) => {
    res.clearCookie('token', {
      httpOnly: true,
      secure: false, // set true in production
      sameSite: 'lax'
    });
    res.json({ success: true, message: 'Logged out successfully' });
  });

  app.get('/api/me', (req, res) => {
  const token = req.cookies.token
  if (!token) return res.status(401).json({ message: 'Not logged in' })

  try {
    const decoded = jwt.verify(token, jwt_secret)
    res.json({ loggedIn: true, userId: decoded.id })
  } catch {
    res.status(401).json({ message: 'Invalid token' })
  }
}) // New route to check auth status
}