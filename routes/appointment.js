import express from "express";
import Appointment from "../models/AppointmentSchema.js";
import Treatment from "../models/TreatmentSchema.js";
import Doctor from "../models/DoctorSchema.js";
import User from "../models/UserSchema.js";
import auth from "../auth/Middleware.js";

const router = express.Router();
router.get("/count", async (req, res) => {
  try {
    const count = await Appointment.countDocuments();
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: "Error fetching doctors count" });
  }
});
// إنشاء موعد
router.post("/createAppointment", auth(), async (req, res) => {
  try {
    const { doctor, date, reason } = req.body;
    if (!doctor || !date || !reason) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const existingAppointment = await Appointment.findOne({
      doctor,
      date: new Date(date),
    });

    if (existingAppointment) {
      return res.status(400).json({ message: "This appointment slot is already booked for this doctor." });
    }

    const appointment = await Appointment.create({
      user: req.user.id,
      doctor,
      date,
      reason,
    });

    res.status(201).json(appointment);
  } catch (error) {
    console.error("Error creating appointment:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// حذف موعد
router.post("/deleteAppointment/:id", auth(), async (req, res) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findByIdAndDelete(id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found" });
    res.status(200).json({ message: "Appointment deleted successfully" });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});
// تحديث الحالة إلى "inProgress" 
router.put("/updateStatus/:id", auth(), async (req, res) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // فقط الطبيب صاحب الموعد يمكنه التعديل
    // if (appointment.doctor.toString() !== req.user.id) {
    //   return res.status(403).json({ message: "Access denied. Only the doctor can update this appointment." });
    // }

    // التحقق إن كان الطبيب لديه موعد آخر بالفعل بحالة "inProgress"
    const existingInProgress = await Appointment.findOne({
      doctor: req.user.id,
      status: "inProgress",
      _id: { $ne: id } // استبعاد الموعد الحالي
    });

    if (existingInProgress) {
      return res.status(400).json({
        message: "You already have an appointment in progress. Complete it before starting a new one."
      });
    }

    appointment.status = "inProgress";
    await appointment.save();

    res.status(200).json({
      message: "Appointment marked as in progress.",
      _id: appointment._id,
      status: appointment.status
    });
  } catch (error) {
    console.error("Error updating appointment status:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});
// router.get("/count", async (req, res) => {
//   try {
//     const count = await Appointment.countDocuments()
//   .$where(date);
//     res.json({ count });
//   } catch (error) {
//     res.status(500).json({ message: "Error fetching doctors count" });
//   }
// });


// ✅ تابع جديد لتغيير الحالة إلى "completed"
router.put("/completeAppointment/:id", auth(), async (req, res) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // // فقط الطبيب صاحب الموعد يمكنه التعديل
    // if (appointment.doctor.toString() !== req.user.id) {
    //   return res.status(403).json({ message: "Access denied. Only the doctor can complete this appointment." });
    // }

    // فقط الموعد الذي حالته "inProgress" يمكن إكماله
    if (appointment.status !== "inProgress") {
      return res.status(400).json({
        message: "Only appointments that are currently in progress can be marked as completed."
      });
    }

    appointment.status = "completed";
    await appointment.save();

    res.status(200).json({
      message: "Appointment marked as completed successfully.",
      _id: appointment._id,
      status: appointment.status
    });
  } catch (error) {
    console.error("Error completing appointment:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});
// إضافة علاج
router.post("/addTreatment/:id", auth(), async (req, res) => {
  try {
    const { id } = req.params;
    const { treatments } = req.body;

    if (!treatments || !Array.isArray(treatments) || treatments.length === 0) {
      return res.status(400).json({ message: "A list of treatments is required." });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) return res.status(404).json({ message: "Appointment not found." });

    // if (appointment.doctor.toString() !== req.user.id) {
    //   return res.status(403).json({ message: "Only the doctor can add treatments." });
    // }

    const newTreatment = await Treatment.create({
      doctor: req.user.id,
      patient: appointment.user,
      appointment: id,
      treatments
    });

    res.status(200).json(newTreatment);
  } catch (error) {
    console.error("Error adding treatments:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});
router.get("/getTreatment/:appointmentId", auth(), async (req, res) => {
  try {
    const { appointmentId } = req.params;

    // البحث عن العلاج المرتبط بالموعد
    const treatment = await Treatment.findOne({ appointment: appointmentId })
      .populate("doctor", "name email"); // فقط populate للطبيب إن أردت

    if (!treatment) {
      return res.status(404).json({ message: "Treatment not found for this appointment." });
    }

    // نرسل الرد بدون patient
    res.status(200).json({
      appointmentId: treatment.appointment,
      treatments: treatment.treatments, // قائمة العلاجات
      createdAt: treatment.createdAt,
      updatedAt: treatment.updatedAt,
    });
  } catch (error) {
    console.error("Error fetching treatment:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// جلب المواعيد مع العلاجات
router.get("/myAppointments", auth(), async (req, res) => {
  try {
    // تحديد نوع المستخدم من الـ token (userType)
    const { id, role } = req.user; // يجب أن يحتوي الـ token على role = 'doctor' أو 'user'

    let filter = {};

    if (role === "doctor") {
      filter = { doctor: id };
    } else {
      // المريض
      filter = { user: id };
    }

    // جلب المواعيد مع بيانات الطبيب والمريض
    const appointments = await Appointment.find(filter)
      .populate("doctor", "name specialty image")
      .populate("user", "name email")
      .lean();


    // جلب قائمة العلاجات المرتبطة بكل موعد
    const appointmentsWithTreatments = await Promise.all(
      appointments.map(async (appt) => {
        const treatmentsList = await Treatment.find({ appointment: appt._id })
          .populate("doctor", "name specialty")
          .populate("patient", "name email")
          .lean();

        return { ...appt, treatmentsList };
      })
    );

    res.status(200).json(appointmentsWithTreatments);
  } catch (error) {
    console.error("Error fetching appointments:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});


// البحث عن المواعيد
router.get("/searchAppointments", async (req, res) => {
  try {
    const { query } = req.query;
    if (!query || query.trim() === "") {
      return res.status(400).json({ message: "Search query is required" });
    }

    // نقسم النص إلى كلمات (مثلاً "ahmed ali 65f" => ["ahmed", "ali", "65f"])
    const terms = query.trim().split(/\s+/);

    // نجلب كل المواعيد مع بيانات الطبيب والمريض
    const appointments = await Appointment.find()
      .populate("doctor", "name specialty")
      .populate("user", "name email")
      .lean();

    // فلترة محلية — تحقق إذا أي كلمة من كلمات البحث موجودة
    const filtered = appointments.filter((appt) =>
      terms.every((term) => {
        const regex = new RegExp(term, "i");
        return (
          regex.test(appt.doctor?.name || "") ||
          regex.test(appt.user?.name || "") ||
          appt._id.toString().includes(term)
        );
      })
    );

    res.status(200).json({ appointments: filtered });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

router.get("/AllAppointments", async (req, res) => {
  try {
    // جلب المواعيد مع بيانات الطبيب والمريض
    const appointments = await Appointment.find()
      .populate("doctor", "name specialty image")
      .populate("user", "name email")
      .lean();


    // جلب قائمة العلاجات المرتبطة بكل موعد
    const appointmentsWithTreatments = await Promise.all(
      appointments.map(async (appt) => {
        const treatmentsList = await Treatment.find({ appointment: appt._id })
          .populate("doctor", "name specialty")
          .populate("patient", "name email")
          .lean();

        return { ...appt, treatmentsList };
      })
    );

    res.status(200).json(appointmentsWithTreatments);
  } catch (error) {
    console.error("Error fetching appointments:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export default router;
