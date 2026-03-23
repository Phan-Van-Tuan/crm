import mongoose from 'mongoose'

const addressMappingSchema = new mongoose.Schema({
  old_ward_code: { type: String, required: true, index: true },
  old_ward_name: { type: String },
  old_district_name: { type: String },
  old_province_name: { type: String },
  new_ward_code: { type: String, required: true, index: true },
  new_ward_name: { type: String },
  new_province_name: { type: String },
  new_ward_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MasterLocation' }
}, { timestamps: true })

export default mongoose.model('AddressMapping', addressMappingSchema)
