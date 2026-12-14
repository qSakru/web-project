import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../config/jwt.js'

export const authenticate = (req, res, next) => {
  const token = req.cookies?.token
  if (!token) return res.status(401).json({ error: 'Ei kirjautunut' })

  try {
    req.user = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] })
    next()
  } catch {
    res.status(401).json({ error: 'Virheellinen tai vanhentunut token' })
  }
}