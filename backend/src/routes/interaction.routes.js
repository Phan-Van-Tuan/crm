import { Router } from 'express'
import Interaction from '../models/Interaction.js'
import Customer from '../models/Customer.js'
import { protect } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()
router.use(protect)

// Helper to recalculate next appointment
async function updateCustomerNextAppointment(customerId) {
  const nextAppt = await Interaction.findOne({ 
    customer_id: customerId, 
    status: 'PENDING' 
  }).sort({ interaction_time: 1 })

  await Customer.findByIdAndUpdate(customerId, {
    next_appointment: nextAppt ? {
      id: nextAppt._id,
      date: nextAppt.interaction_time
    } : null
  })
}

// GET /api/interactions
router.get('/', async (req, res, next) => {
  try {
    const { customer_id, status } = req.query
    const filter = {}
    if (customer_id) filter.customer_id = customer_id
    if (status) filter.status = status

    const sortOrder = status === 'PENDING' ? { interaction_time: 1 } : { interaction_time: -1 }

    const data = await Interaction.find(filter)
      .populate('created_by', 'name')
      .populate('customer_id', 'full_name phone status company_name zalo next_appointment')
      .sort(sortOrder)
    res.json({ success: true, data })
  } catch (err) { next(err) }
})

// POST /api/interactions
router.post('/', async (req, res, next) => {
  try {
    const { customer_id, contact_method } = req.body
    
    if (contact_method) {
      const customer = await Customer.findById(customer_id)
      if (!customer) throw new AppError('Khách hàng không tồn tại', 404)
      
      if (contact_method === 'ZALO' && !customer.zalo) {
        throw new AppError('Khách hàng chưa có thông tin Zalo', 400)
      }
      if (contact_method === 'PHONE' && !customer.phone) {
        throw new AppError('Khách hàng chưa có số điện thoại', 400)
      }
    }

    const interaction = await Interaction.create({ ...req.body, created_by: req.user.id })
    await updateCustomerNextAppointment(interaction.customer_id)
    res.status(201).json({ success: true, data: interaction })
  } catch (err) { next(err) }
})

// PATCH /api/interactions/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const interaction = await Interaction.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    )
    if (!interaction) throw new AppError('Không tìm thấy tương tác/lịch hẹn', 404)
    
    await updateCustomerNextAppointment(interaction.customer_id)
    res.json({ success: true, data: interaction })
  } catch (err) { next(err) }
})

// DELETE /api/interactions/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const interaction = await Interaction.findByIdAndDelete(req.params.id)
    if (!interaction) throw new AppError('Không tìm thấy tương tác/lịch hẹn', 404)
    
    await updateCustomerNextAppointment(interaction.customer_id)
    res.json({ success: true, message: 'Đã xóa bản ghi' })
  } catch (err) { next(err) }
})

export default router
