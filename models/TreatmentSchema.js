import mongoose from "mongoose";
import Appointment from "./AppointmentSchema.js"; // استيراد Appointment إذا كنت تحتاجه

// مخطط العلاج الفرعي داخل Treatment
const subTreatmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, default: 1 },
  subtotal: { type: Number, default: 0 },
});

// مخطط العلاج المرتبط بالموعد
const treatmentSchema = new mongoose.Schema({
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
    required: true,
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Appointment",
    required: true,
  },
  date: { type: Date, default: Date.now },
  treatments: { type: [subTreatmentSchema], default: [] }, // مصفوفة العلاجات الفرعية
  totalPrice: { type: Number, default: 0 }, 
});

// Hook لحساب المجموع التلقائي قبل الحفظ
treatmentSchema.pre("save", function (next) {
  let total = 0;
  this.treatments.forEach((t) => {
    t.subtotal = t.price * t.quantity;
    total += t.subtotal;
  });
  this.totalPrice = 50 + total;
  next();
});

const Treatment = mongoose.model("Treatment", treatmentSchema);
export default Treatment;
