import mongoose from 'mongoose'

const ticketSchema = new mongoose.Schema({
  contract_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Contract', required: true },
  machine_model: { type: String, required: true },
  assigned_to: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  issue_desc: { type: String, required: true },
  status: { type: String, enum: ['OPEN', 'PROGRESS', 'RESOLVED'], default: 'OPEN' },
}, { timestamps: true })

export default mongoose.model('Ticket', ticketSchema)
