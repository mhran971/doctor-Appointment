import dotenv from "dotenv";
dotenv.config({ path: './.env' });

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import User from "./routes/user.js";
import Doctor from "./routes/doctor.js";
import Appointment from "./routes/appointment.js";
import Departments from "./routes/Departments.js";


const app = express();
 
// Middleware
app.use(express.json());
app.use(cors({ origin: 'http://localhost:3000' }));


// Routes
app.use("/user", User);
app.use("/doctor", Doctor);
app.use('/uploads', express.static('uploads'));
app.use('/appointments',Appointment);
app.use('/Departments',Departments);


// مثال route
app.get("/", (req, res) => {
  res.send("Backend is running on port 5000");
});

const PORT = 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

startServer();
