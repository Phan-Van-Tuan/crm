import mongoose from 'mongoose'

const masterLocationSchema = new mongoose.Schema({
  type: { type: String, enum: ['PROVINCE', 'DISTRICT', 'WARD'], required: true },
  name: { type: String, required: true },
  short_name: { type: String },
  code: { type: String, required: true },
  version: { type: String, enum: ['V1', 'V2'], default: 'V2' },
  parent_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MasterLocation', default: null },
  mapping_id: { type: mongoose.Schema.Types.ObjectId, ref: 'MasterLocation', default: null },
})

masterLocationSchema.index({ code: 1, type: 1, version: 1 }, { unique: true })

export default mongoose.model('MasterLocation', masterLocationSchema)
