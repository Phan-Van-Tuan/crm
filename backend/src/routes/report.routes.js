import { Router } from 'express'
import Customer from '../models/Customer.js'
import Ticket from '../models/Ticket.js'
import Contract from '../models/Contract.js'
import { protect } from '../middleware/auth.js'

const router = Router()
router.use(protect)

// GET /api/reports/stats
router.get('/stats', async (req, res, next) => {
  try {
    const totalCustomers = await Customer.countDocuments({ lifecycle_stage: 'CUSTOMER' })
    const totalLeads = await Customer.countDocuments({ lifecycle_stage: 'LEAD' })
    const activeContracts = await Contract.countDocuments()
    const openTickets = await Ticket.countDocuments({ status: { $ne: 'RESOLVED' } })

    res.json({
      success: true,
      data: {
        totalCustomers,
        totalLeads,
        activeContracts,
        openTickets
      }
    })
  } catch (err) { next(err) }
})

// GET /api/reports/growth
router.get('/growth', async (req, res, next) => {
  try {
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
    sixMonthsAgo.setDate(1)
    sixMonthsAgo.setHours(0, 0, 0, 0)

    const growth = await Customer.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" },
            stage: "$lifecycle_stage"
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ])

    res.json({ success: true, data: growth })
  } catch (err) { next(err) }
})

// GET /api/reports/distribution
router.get('/distribution', async (req, res, next) => {
  try {
    const statusDist = await Customer.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ])
    res.json({ success: true, data: { statusDist } })
  } catch (err) { next(err) }
})

export default router
