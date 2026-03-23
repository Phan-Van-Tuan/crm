import mongoose from 'mongoose'

const interactionSchema = new mongoose.Schema({
  customer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  interaction_time: { type: Date, default: Date.now, required: true }, // For appointments, this is scheduled time
  content: { type: String, required: true }, // The description or goal of the interaction/appointment
  title: { type: String }, // Optional summary title for calendar
  end_time: { type: Date }, // End time for appointments
  location: { type: String }, // Meeting location
  
  // Appointment fields
  status: {
    type: String,
    enum: ['PENDING', 'COMPLETED', 'CANCELLED'],
    default: 'COMPLETED' // Default to COMPLETED for backward compatibility with old interactions
  },
  contact_method: {
    type: String,
    enum: ['ZALO', 'PHONE', 'MEETING', 'OTHER']
  },
  completion_note: { type: String }, // Used when an appointment is completed
}, { timestamps: true })

export default mongoose.model('Interaction', interactionSchema)
