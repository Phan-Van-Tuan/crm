import jwt from 'jsonwebtoken'
import { AppError } from './errorHandler.js'

export const protect = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) throw new AppError('Chưa đăng nhập, vui lòng đăng nhập để tiếp tục', 401)
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return next(new AppError('Phiên đăng nhập hết hạn, vui lòng đăng nhập lại', 401))
    }
    next(err)
  }
}

export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    return next(new AppError('Bạn không có quyền thực hiện thao tác này', 403))
  }
  next()
}
