import 'dotenv/config'
import mongoose from 'mongoose'
import User from './src/models/User.js'

const seedAdminAccount = async () => {
  try {
    const mongoUri = process.env.MONGO_URI
    if (!mongoUri) throw new Error('MONGO_URI không được tìm thấy trong file .env')

    console.log('Đang kết nối MongoDB Cloud...')
    await mongoose.connect(mongoUri)
    console.log('Đã kết nối.')

    const adminEmail = 'admin@crm.com'
    const existing = await User.findOne({ email: adminEmail })

    if (existing) {
      console.log(`⚠️ Tài khoản ${adminEmail} đã tồn tại. Bỏ qua bước tạo Root.`)
    } else {
      const admin = new User({
        name: 'Super Admin',
        email: adminEmail,
        password: 'admin123', // Bcrypt pre-save hook sẽ tự hash trong models/User.js
        role: 'ADMIN',
        is_active: true
      })
      await admin.save()
      console.log(`✅ Đã tạo tài khoản ROOT thành công: ${adminEmail} (pass: admin123)`)
    }

    process.exit(0)
  } catch (err) {
    console.error('Lỗi khi seed tài khoản Admin:', err)
    process.exit(1)
  }
}

seedAdminAccount()
