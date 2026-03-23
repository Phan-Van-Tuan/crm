import { Router } from 'express'
import Customer from '../models/Customer.js'
import { protect } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'

const router = Router()
router.use(protect)

import { QueryHelper } from '../utils/queryHelper.js'

// GET /api/customers
router.get('/', async (req, res, next) => {
  try {
    // 1) Define base filter (Sales access control)
    const baseFilter = {}
    if (req.user.role !== 'ADMIN') baseFilter.owner_id = req.user.id

    // 2) Initialize helper with Mongoose query
    const features = new QueryHelper(Customer.find(baseFilter), req.query)
      .filter()
      .sort()
      .limitFields()
      .paginate()

    // 3) Execute query
    const data = await features.query.populate('province_id district_id ward_id province_v1_id district_v1_id ward_v1_id', 'name')
    
    // 4) Get total count for pagination (excluding logic that should only apply to results)
    const totalCountFeatures = new QueryHelper(Customer.find(baseFilter), req.query).filter()
    const total = await totalCountFeatures.query.countDocuments()

    res.json({ 
      success: true, 
      count: data.length,
      total, 
      page: Number(req.query.page) || 1, 
      limit: Number(req.query.limit) || 20,
      data 
    })
  } catch (err) { next(err) }
})

// GET /api/customers/:id
router.get('/:id', async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id)
      .populate('province_id district_id ward_id province_v1_id district_v1_id ward_v1_id', 'name')
      .populate('owner_id', 'name email')
    if (!customer) throw new AppError('Không tìm thấy khách hàng', 404)
    res.json({ success: true, data: customer })
  } catch (err) { next(err) }
})

// POST /api/customers
router.post('/', async (req, res, next) => {
  try {
    const customer = await Customer.create({ ...req.body, owner_id: req.user.id })
    res.status(201).json({ success: true, data: customer })
  } catch (err) {
    if (err.code === 11000) return next(new AppError('Số điện thoại đã tồn tại trong hệ thống'))
    next(err)
  }
})

// POST /api/customers/import
router.post('/import', async (req, res, next) => {
  try {
    const customersData = req.body;
    if (!Array.isArray(customersData)) {
      throw new AppError('Dữ liệu không hợp lệ', 400);
    }
    
    // Process and add owner_id
    const processedData = customersData.map(customer => ({
      ...customer,
      owner_id: req.user.id
    }));

    // Perform bulk insertion. Using insertMany which skips validation by default if not careful, but mongoose validations apply.
    // For handling dups, we can use ordered: false to insert all non-duplicates.
    const result = await Customer.insertMany(processedData, { ordered: false });
    
    res.status(201).json({ 
      success: true, 
      message: `Đã nhập thành công ${result.length} khách hàng`,
      data: result 
    });
  } catch (err) {
    // Handling duplicate keys for insertMany with ordered: false
    if (err.code === 11000 || (err.writeErrors && err.writeErrors.length > 0)) {
      const insertedDocs = err.insertedDocs ? err.insertedDocs.length : 0;
      res.status(207).json({
        success: true,
        message: `Đã nhập thành công ${insertedDocs} khách hàng. Một số khách hàng bị bỏ qua do trùng số điện thoại.`,
        error: "Trùng lặp dữ liệu",
        details: err.writeErrors
      });
    } else {
      next(err);
    }
  }
})

// PATCH /api/customers/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!customer) throw new AppError('Không tìm thấy khách hàng', 404)
    res.json({ success: true, data: customer })
  } catch (err) { next(err) }
})

// DELETE /api/customers/bulk/abandoned
router.delete('/bulk/abandoned', async (req, res, next) => {
  try {
    const filter = { status: 'BO' }
    if (req.user.role !== 'ADMIN') filter.owner_id = req.user.id

    const result = await Customer.deleteMany(filter)
    res.json({ 
      success: true, 
      message: `Đã xóa ${result.deletedCount} khách hàng "Từ bỏ"`,
      deletedCount: result.deletedCount 
    })
  } catch (err) { next(err) }
})

// DELETE /api/customers/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id)
    if (!customer) throw new AppError('Không tìm thấy khách hàng', 404)
    res.status(204).send()
  } catch (err) { next(err) }
})

export default router
