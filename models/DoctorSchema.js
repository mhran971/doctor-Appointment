import mongoose from "mongoose";

const DoctorSchema = new mongoose.Schema({
  name: String,
  specialty: String,
  image: String,
  description: String,
  experienceYears: Number,
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});


const Doctor = mongoose.model("Doctor", DoctorSchema);
export default Doctor;
