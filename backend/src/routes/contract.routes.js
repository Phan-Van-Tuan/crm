import { Router } from 'express'
import Contract from '../models/Contract.js'
import { protect } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()
router.use(protect)

router.get('/', async (req, res, next) => {
  try {
    const { customer_id } = req.query
    const filter = customer_id ? { customer_id } : {}
    const data = await Contract.find(filter)
      .populate('customer_id', 'full_name phone')
      .populate('machine_id')
      .sort({ started_date: -1 })
    res.json({ success: true, data })
  } catch (err) { next(err) }
})

// GET /api/contracts/:id
router.get('/:id', async (req, res, next) => {
  try {
    const contract = await Contract.findById(req.params.id)
      .populate('customer_id', 'full_name phone')
    if (!contract) throw new AppError('Không tìm thấy hợp đồng', 404)
    res.json({ success: true, data: contract })
  } catch (err) { next(err) }
})


router.post('/', async (req, res, next) => {
  try {
    const contract = await Contract.create(req.body)
    res.status(201).json({ success: true, data: contract })
  } catch (err) {
    if (err.code === 11000) return next(new AppError('Mã hợp đồng đã tồn tại'))
    next(err)
  }
})

// PATCH /api/contracts/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const contract = await Contract.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!contract) throw new AppError('Không tìm thấy hợp đồng', 404)
    res.json({ success: true, data: contract })
  } catch (err) { next(err) }
})

// DELETE /api/contracts/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const contract = await Contract.findByIdAndDelete(req.params.id)
    if (!contract) throw new AppError('Không tìm thấy hợp đồng', 404)
    res.status(204).send()
  } catch (err) { next(err) }
})


export default router
