import 'dotenv/config'
import mongoose from 'mongoose'
import Customer from './src/models/Customer.js'
import AddressMapping from './src/models/AddressMapping.js'

const migrateCustomers = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/crm'
    console.log(`Đang kết nối MongoDB: ${mongoUri}`)
    await mongoose.connect(mongoUri)
    console.log('Đã kết nối. Đang tìm kiếm khách hàng cần cập nhật địa chỉ từ V1 lên V2...')

    // Tìm những customer có ward_v1_id hoặc district_id cũ nhưng chưa có ward_id mới,
    // hoặc có thể quyét toàn bộ customer cũ.
    // Giả sử để đơn giản, chúng ta sẽ lấy tất cả customer và dọn dẹp data
    const customers = await Customer.find({ ward_v1_id: { $exists: true, $ne: null } }).populate('ward_v1_id')
    
    let updatedCount = 0

    for (const customer of customers) {
      if (!customer.ward_v1_id) continue

      const oldWardCode = customer.ward_v1_id.code
      const mapping = await AddressMapping.findOne({ old_ward_code: oldWardCode }).populate('new_ward_id')
      
      if (mapping && mapping.new_ward_id) {
        customer.ward_id = mapping.new_ward_id._id
        customer.province_id = mapping.new_ward_id.parent_id
        // District_id không còn dùng trong V2
        customer.district_id = null
        
        await customer.save()
        updatedCount++
      }
    }

    console.log(`Đã cập nhật thành công ${updatedCount} khách hàng sang cấu trúc địa chỉ V2.`)
    process.exit(0)
  } catch (err) {
    console.error('Lỗi khi migrate dữ liệu khách hàng:', err)
    process.exit(1)
  }
}

migrateCustomers()
