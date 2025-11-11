<<<<<<< HEAD
# doctor_Appointment
A full-stack web application for managing doctor appointments, built with Node.js/Express backend and React frontend. Users can register, login, book appointments with doctors, view their appointments, and doctors can manage their schedules.
=======
# Doctor Appointment System

A full-stack web application for managing doctor appointments, built with Node.js/Express backend and React frontend. Users can register, login, book appointments with doctors, view their appointments, and doctors can manage their schedules.

## Features

- User registration and authentication (JWT-based)
- Doctor profiles and listings
- Appointment booking and management
- Role-based access (Patient, Doctor, Admin)
- File uploads for doctor images
- Responsive UI with Tailwind CSS
- MongoDB database with migrations

## Prerequisites

- Node.js (version 18 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd doctorAppointment
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   cd ..
   ```

4. Set up environment variables:
   - Copy `.env.example` to `.env`
   - Update the values according to your setup (see Environment Variables section)

5. Run database migrations to set up collections and seed demo data:
   ```bash
   npx migrate-mongo up
   ```

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
MONGO_URI=mongodb://127.0.0.1:27017/appointmentsDB
JWT_SECRET=your-secret-key-here
PORT=5000
```

- `MONGO_URI`: MongoDB connection string (local or Atlas)
- `JWT_SECRET`: Secret key for JWT token generation (use a strong, random string)
- `PORT`: Backend server port (default: 5000)

## Running the Application

### Development Mode (Recommended for development)
Run both backend and frontend concurrently:
```bash
npm run dev:all
```
This will start:
- Backend server on http://localhost:5000
- Frontend development server on http://localhost:3000

### Production Mode
Build and run for production:
```bash
npm run start:all
```

### Individual Services
- Backend only: `npm run dev` (with nodemon) or `npm start`
- Frontend only: `cd frontend && npm start`

## API Examples

### Authentication
**Login:**
```bash
POST /user/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "userPass123"
}
```

**Register:**
```bash
POST /user/register
Content-Type: application/json

{
  "name": "New User",
  "email": "newuser@example.com",
  "password": "password123"
}
```

### Doctors
**Get all doctors:**
```bash
GET /doctor/doctors
```

**Get doctor by ID:**
```bash
GET /doctor/doctors/:id
```

### Appointments
**Book appointment:**
```bash
POST /appointments/book
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "doctorId": "doctor-id",
  "date": "2024-01-15",
  "time": "10:00",
  "reason": "Checkup"
}
```

**Get user appointments:**
```bash
GET /appointments/my-appointments
Authorization: Bearer <jwt-token>
```

## Demo Login Credentials

The application comes with pre-seeded demo users for testing. After running migrations, you can login with these credentials:

### Patient/User
- Email: `user@example.com`
- Password: `userPass123`
- Role: Patient (can book appointments, view own appointments)

### Doctor
- Email: `Johnsonq21ws@example.com`
- Password: `securePass123`
- Role: Doctor (can view/manage appointments, update profile)

### Admin
- Email: `admin@example.com`
- Password: `adminPass123`
- Role: Admin (full access to system management)

## Database Management

### Migration Commands
- Run all pending migrations: `npx migrate-mongo up`
- Rollback last migration: `npx migrate-mongo down`
- Check migration status: `npx migrate-mongo status`
- Create new migration: `npx migrate-mongo create <migration-name>`

### Seeding Demo Data
Migrations automatically seed the database with sample doctors, users, and appointments. To reset demo data:
```bash
npx migrate-mongo down
npx migrate-mongo up
```

## Project Structure

```
doctorAppointment/
├── config/              # Database configuration
├── migrations/          # Database migrations and seeds
├── models/              # Mongoose schemas
├── routes/              # API routes
├── uploads/             # File uploads directory
├── frontend/            # React frontend application
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── context/
│   └── package.json
├── .env                 # Environment variables
├── .env.example         # Environment template
├── package.json         # Backend dependencies and scripts
├── server.js            # Main server file
└── README.md            # This file
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and commit: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the ISC License.
>>>>>>> ec5e1b7 (Initial project upload)
