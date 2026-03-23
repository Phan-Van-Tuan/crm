import { Router } from 'express'
import User from '../models/User.js'
import jwt from 'jsonwebtoken'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body
    if (!name || !email || !password) throw new AppError('Vui lòng điền đầy đủ thông tin')
    const user = await User.create({ name, email, password, role })
    const token = signToken(user)
    res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role } })
  } catch (err) {
    if (err.code === 11000) return next(new AppError('Email đã được sử dụng'))
    next(err)
  }
})

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body
    if (!email || !password) throw new AppError('Vui lòng nhập email và mật khẩu')
    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.comparePassword(password))) throw new AppError('Email hoặc mật khẩu không đúng', 401)
    if (!user.is_active) throw new AppError('Tài khoản đã bị vô hiệu hóa', 403)
    const token = signToken(user)
    res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role: user.role } })
  } catch (err) {
    next(err)
  }
})

export default router
