import mongoose from 'mongoose'

const customerSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true, index: true },
  zalo: { type: String },
  full_name: { type: String, required: true, trim: true },
  email: { type: String },
  company_name: { type: String },
  // Address V2 (Default)
  province_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MasterLocation' },
  district_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MasterLocation' }, // DEPRECATED in V2 (since 2025 structure)
  ward_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MasterLocation' },
  // Address V1 (Legacy - optional but searchable)
  province_v1_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MasterLocation' },
  district_v1_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MasterLocation' },
  ward_v1_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MasterLocation' },

  street_address: { type: String },
  gender: { type: String, enum: ['MALE', 'FEMALE', 'OTHER'] },
  birth_year: { type: Number },
  role_title: { type: String }, // Enum: Chủ xưởng, Quản đốc, Kỹ thuật...
  current_system: { type: String },
  investment_level: { type: String, enum: ['NEW', '1-2_YEARS', 'LONG_TERM'] },
  financial_cap: { type: String, enum: ['SMALL', 'MEDIUM', 'LARGE', 'PROJECT'] },
  status: {
    type: String,
    enum: ['NEW', 'POTENTIAL', 'MARKETING', 'SENT_DOC', 'SUCCESS', 'BO', 'OLD'],
    default: 'NEW',
    required: true,
  },
  lifecycle_stage: {
    type: String,
    enum: ['LEAD', 'CUSTOMER'],
    default: 'LEAD',
    required: true,
  },
  owner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  next_appointment: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: 'Interaction' },
    date: { type: Date }
  },
  note: { type: String },
  description: { type: String },
}, { timestamps: true })

// Full-text index for search
customerSchema.index({ full_name: 'text', phone: 'text' })

export default mongoose.model('Customer', customerSchema)
