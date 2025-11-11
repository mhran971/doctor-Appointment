// في ملف AppointmentSchema.js
import mongoose from "mongoose";

const AppointmentSchema = new mongoose.Schema({
    user:{ type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    doctor:{ type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    date: Date,
    reason: String,
    status: { type: String, enum: ['waiting','inProgress','completed', 'canceled'], default: 'waiting' },
}, { toJSON: { virtuals: true }, toObject: { virtuals: true } });

// تعريف virtual للعلاجات المرتبطة
AppointmentSchema.virtual('treatmentsList', {
    ref: 'Treatment',
    localField: '_id',
    foreignField: 'appointment',
});

const Appointment = mongoose.model("Appointment", AppointmentSchema);
export default Appointment;
