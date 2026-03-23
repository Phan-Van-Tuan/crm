import { Router } from 'express'
import Ticket from '../models/Ticket.js'
import { protect } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()
router.use(protect)

router.get('/', async (req, res, next) => {
  try {
    const { status, customer_id } = req.query
    const filter = {}
    if (status) filter.status = status
    if (customer_id) filter.customer_id = customer_id
    
    const data = await Ticket.find(filter)
      .populate('assigned_to', 'name')
      .sort({ createdAt: -1 })
    res.json({ success: true, data })
  } catch (err) { next(err) }
})

// GET /api/tickets/:id
router.get('/:id', async (req, res, next) => {
  try {
    const ticket = await Ticket.findById(req.params.id).populate('assigned_to', 'name')
    if (!ticket) throw new AppError('Không tìm thấy ticket', 404)
    res.json({ success: true, data: ticket })
  } catch (err) { next(err) }
})


router.post('/', async (req, res, next) => {
  try {
    const ticket = await Ticket.create(req.body)
    res.status(201).json({ success: true, data: ticket })
  } catch (err) { next(err) }
})

router.patch('/:id', async (req, res, next) => {
  try {
    const ticket = await Ticket.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!ticket) throw new AppError('Không tìm thấy ticket', 404)
    res.json({ success: true, data: ticket })
  } catch (err) { next(err) }
})

// DELETE /api/tickets/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const ticket = await Ticket.findByIdAndDelete(req.params.id)
    if (!ticket) throw new AppError('Không tìm thấy ticket', 404)
    res.status(204).send()
  } catch (err) { next(err) }
})


export default router
