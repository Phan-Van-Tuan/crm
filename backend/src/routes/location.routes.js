import { Router } from 'express'
import * as locationService from '../services/locationService.js'
import { protect, authorize } from '../middleware/auth.js'

const router = Router()

router.use(protect)

router.get('/provinces', async (req, res, next) => {
  try {
    const { version } = req.query
    const provinces = await locationService.getProvinces(version || 'V2')
    res.json({ success: true, data: provinces })
  } catch (err) { next(err) }
})

// V1 Compat: get districts for a province
router.get('/districts/:provinceId', async (req, res, next) => {
  try {
    const districts = await locationService.getDistricts(req.params.provinceId)
    res.json({ success: true, data: districts })
  } catch (err) { next(err) }
})

// V2: get wards directly for a province, or V1: get wards for a district
router.get('/wards/:parentId', async (req, res, next) => {
  try {
    const wards = await locationService.getWards(req.params.parentId)
    res.json({ success: true, data: wards })
  } catch (err) { next(err) }
})

// Endpoint to map old ward code to new ward ID
router.get('/map-ward/:oldCode', async (req, res, next) => {
  try {
    const newWard = await locationService.convertOldWardToNewWard(req.params.oldCode)
    if (!newWard) {
      return res.status(404).json({ success: false, message: 'Mapping not found' })
    }
    res.json({ success: true, data: newWard })
  } catch (err) { next(err) }
})

export default router
