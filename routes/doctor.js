import express from "express";
import Doctor from "../models/DoctorSchema.js";
import multer from "multer";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import Appointment from "../models/AppointmentSchema.js";
import auth from "../auth/Middleware.js";


const router = express.Router();

// === Multer config for image upload ===
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./uploads");
  },
  filename: function (req, file, cb) {
    const ext = file.originalname.split(".").pop();
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + "." + ext);
  },
});

const upload = multer({ storage: storage });

/* ---------------------- ADD DOCTOR ---------------------- */
router.post("/addDoctors", auth("admin"),upload.single("image"), async (req, res) => {
  try {
    const { name, specialty, description, experienceYears, email, password } = req.body;
    const image = req.file ? req.file.filename : null;

    if (!name || !specialty || !description || !experienceYears || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingDoctor = await Doctor.findOne({ email });
    if (existingDoctor) {
      return res.status(400).json({ message: "Doctor already exists" });
    }
   
        const hashedPassword = await bcrypt.hash(password, 10);
    
    const newDoctor = new Doctor({
      name,
      specialty,
      description,
      experienceYears,
      email,
      password: hashedPassword,
      image,
    });

    const savedDoctor = await newDoctor.save();
    res.status(201).json(savedDoctor);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});

/* ---------------------- LOGIN DOCTOR ---------------------- */
 router.post("/login", async (req, res) => {
        try {
            const { email, password } = req.body;
            if (!email || !password) {
                return res.status(400).json({ message: "All fields are required" });
            }
            const user = await Doctor.findOne({ email });
            if (!user) {
                return res.status(400).json({ message: "Doctor not found" });
            }
            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                return res.status(400).json({ message: "Invalid credentials" });
            }
            let token = jwt.sign({ email: user.email, id: user._id ,role:user.role}, process.env.JWT_SECRET, { expiresIn: '1w' });
            res.status(200).json({
                message: "Login successful",
                token: token,
                user: {
                    name: user.name,
                    email: user.email,
                    _id: user._id,
                    role: user.role,
                    password: user.password
                
                }
            });
        } catch (error) {
            console.error("Error in user login:", error);
            res.status(500).json({ message: "Server error" });
        }
    });
    


/* ---------------------- GET ALL DOCTORS ---------------------- */
router.get("/allDoctors", async (req, res) => {
  const doctors = await Doctor.find();
  res.json(doctors);
});

/* ---------------------- COUNT DOCTORS ---------------------- */
router.get("/count", async (req, res) => {
  try {
    const count = await Doctor.countDocuments();
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: "Error fetching doctors count" });
  }
});

/* ---------------------- FILTER BY SPECIALTY ---------------------- */
router.get("/doctors/bySpecialty/:specialty",async(req,res)=>{
  try {
    const {specialty} = req.params;
    console.log('Searching for specialty:', specialty)
    const doctors = await Doctor.find({
      specialty : { $regex: new RegExp(specialty, 'i')}

    })

     console.log('Found doctors:', doctors.length);
    res.json(doctors);
  } catch (error) {
      console.error("error",error)
      res.status(500).json({message:error.message})
  }

})

/* ---------------------- GET DOCTOR BY ID ---------------------- */
router.get("/:id", async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });
  res.json(doctor);
});
router.post("/addTreatments/:id",  async (req, res) => {
  try {
    const { id } = req.params; // رقم الموعد
    const { treatments } = req.body;

    if (!treatments || !Array.isArray(treatments) || treatments.length === 0) {
      return res.status(400).json({ message: "Treatments are required" });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });

    // // فقط الطبيب صاحب الموعد يمكنه تعديل العلاجات
    // if (appointment.doctor.toString() !== req.user.id) {
    //   return res.status(403).json({ message: "Only the doctor can add treatments" });
    // }

    // إضافة العلاجات
    appointment.treatments.push(...treatments);

    // حساب المجموع تلقائياً من pre-save hook
    await appointment.save();

    res.status(200).json(appointment);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});
 

export default router;
