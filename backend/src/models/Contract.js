import mongoose from 'mongoose'

const machineSchema = new mongoose.Schema({
  machine_model: { type: String, required: true },
  warranty_months: { type: Number, required: true, default: 12 },
})

const contractSchema = new mongoose.Schema({
  customer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  contract_code: { type: String, required: true, unique: true },
  started_date: { type: Date, required: true },
  machines: [machineSchema],
}, { timestamps: true })

export default mongoose.model('Contract', contractSchema)
