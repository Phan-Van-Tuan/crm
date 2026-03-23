import 'dotenv/config'
import mongoose from 'mongoose'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import MasterLocation from './src/models/MasterLocation.js'
import AddressMapping from './src/models/AddressMapping.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const seedCurrentLocations = async () => {
  console.log('Đọc dữ liệu địa chỉ mới (V2) từ vn-address.json...')
  const dataPath = path.join(__dirname, 'src', 'vn-address.json')
  const provincesData = JSON.parse(fs.readFileSync(dataPath, 'utf8'))

  console.log(`Bắt đầu đồng bộ ${provincesData.length} tỉnh/thành phố...`)

  // Dùng bulk operations để tối ưu insert
  const locationOps = []

  for (const p of provincesData) {
    // Upsert Province
    locationOps.push({
      updateOne: {
        filter: { code: p.province_code, type: 'PROVINCE', version: 'V2' },
        update: {
          $set: {
            name: p.name,
            short_name: p.short_name,
            code: p.province_code,
            type: 'PROVINCE',
            version: 'V2',
            parent_id: null
          }
        },
        upsert: true
      }
    })

    if (p.wards && p.wards.length > 0) {
      for (const w of p.wards) {
        locationOps.push({
          updateOne: {
            filter: { code: w.ward_code, type: 'WARD', version: 'V2' },
            update: {
              $set: {
                name: w.name,
                code: w.ward_code,
                type: 'WARD',
                version: 'V2'
                // Chúng ta sẽ cập nhật parent_id sau khi insert xong tỉnh
              }
            },
            upsert: true
          }
        })
      }
    }
  }

  console.log('Executing bulk upsert cho Tỉnh và Phường/Xã...')
  if (locationOps.length > 0) {
    await MasterLocation.bulkWrite(locationOps)
  }

  // Cập nhật lại parent_id cho Phường (trỏ về Province tương ứng)
  console.log('Cập nhật liên kết Phường -> Tỉnh...')
  const dbProvinces = await MasterLocation.find({ type: 'PROVINCE', version: 'V2' })
  const provinceMap = {}
  dbProvinces.forEach(p => provinceMap[p.code] = p._id)

  const parentUpdateOps = []
  for (const p of provincesData) {
    const pId = provinceMap[p.province_code]
    if (!pId) continue
    
    if (p.wards && p.wards.length > 0) {
      for (const w of p.wards) {
        parentUpdateOps.push({
          updateOne: {
            filter: { code: w.ward_code, type: 'WARD', version: 'V2' },
            update: { $set: { parent_id: pId } }
          }
        })
      }
    }
  }

  if (parentUpdateOps.length > 0) {
    await MasterLocation.bulkWrite(parentUpdateOps)
  }

  console.log('Đã nhập xong dữ liệu địa chỉ V2 hiện hành.')
}

const seedMappings = async () => {
  console.log('Đọc dữ liệu mapping cũ sang mới từ ward-mappings.json...')
  const mappingPath = path.join(__dirname, 'src', 'ward-mappings.json')
  
  if (!fs.existsSync(mappingPath)) {
    console.log('Không tìm thấy ward-mappings.json, bỏ qua bước nhập mapping.')
    return
  }

  const mappingsData = JSON.parse(fs.readFileSync(mappingPath, 'utf8'))
  if (!mappingsData || mappingsData.length === 0) {
    return
  }

  // Map theo new_ward_code để lấy _id của Phường mới trong MasterLocation
  const allV2Wards = await MasterLocation.find({ type: 'WARD', version: 'V2' })
  const newWardMap = {}
  allV2Wards.forEach(w => newWardMap[w.code] = w._id)

  const mappingOps = []
  for (const m of mappingsData) {
    const newWardId = newWardMap[m.new_ward_code] || null
    
    mappingOps.push({
      updateOne: {
        filter: { old_ward_code: m.old_ward_code },
        update: {
          $set: {
            old_ward_code: m.old_ward_code,
            old_ward_name: m.old_ward_name,
            old_district_name: m.old_district_name,
            old_province_name: m.old_province_name,
            new_ward_code: m.new_ward_code,
            new_ward_name: m.new_ward_name,
            new_province_name: m.new_province_name,
            new_ward_id: newWardId
          }
        },
        upsert: true
      }
    })
  }

  console.log(`Executing bulk upsert cho ${mappingOps.length} bản ghi mapping...`)
  if (mappingOps.length > 0) {
    await AddressMapping.bulkWrite(mappingOps)
  }
  console.log('Đã nhập xong dữ liệu mapping lịch sử.')
}

const seed = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/crm'
    console.log('Đang kết nối MongoDB...')
    await mongoose.connect(mongoUri)
    console.log('Đã kết nối.')

    await seedCurrentLocations()
    await seedMappings()
    
    console.log('Quá trình đồng bộ dữ liệu hoàn tất.')
    process.exit(0)
  } catch (err) {
    console.error('Lỗi khi đồng bộ dữ liệu:', err)
    process.exit(1)
  }
}

seed()
