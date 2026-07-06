# AF-ATTENDANCE — Backend

Node.js + Express + MongoDB Atlas API for the AF-ATTENDANCE attendance system:
GPS-fenced check-in/out with live selfie capture, leave management,
simple payroll, and admin/employee dashboards.

## Setup

```bash
npm install
cp .env.example .env
# edit .env: set MONGO_URI to your MongoDB Atlas connection string,
# and set strong values for JWT_SECRET / JWT_REFRESH_SECRET
npm run seed   # creates a default admin login + a "Head Office" location
npm run dev    # starts on http://localhost:5000 with nodemon
```

Default admin login after seeding (change immediately):
- Email: `admin@viswam.com`
- Password: `Admin@123`

## Architecture

```
config/       DB connection + shared constants
models/       Mongoose schemas (User, Employee, Attendance, Leave, Payroll,
              OfficeLocation, Notification, Settings)
middleware/   JWT auth guard, role-based authorize(), multer upload, error handler
services/     Pure business logic: Haversine-based GPS check, work-hour /
              late / overtime math, payroll net-salary calculation
controllers/  Route handlers
routes/       Express routers, mounted under /api/*
utils/        Token generation, Haversine formula, date helpers, seed script
```

User (auth credentials) and Employee (HR profile) are separate collections
linked 1:1, so login credentials can be deactivated independently of HR data.

## Key business rules implemented

- **GPS fencing**: check-in/out compute the Haversine distance between the
  submitted GPS point and the employee's assigned `OfficeLocation`. Outside
  the radius → rejected with `"Invalid Location..."`.
- **One check-in / one check-out per day**: enforced via a unique
  `(employee, date)` index on `Attendance` plus explicit state checks.
- **Selfie required**: both `/attendance/checkin` and `/attendance/checkout`
  require a `multipart/form-data` `photo` file field.
- **Work hours / late / overtime**: calculated in
  `services/attendanceService.js` from check-in/out timestamps vs. the
  configured office start hour and grace period.
- **Missed checkout**: admin can call `PUT /attendance/:id/regularize`.
- **Payroll**: `POST /payroll` pulls the month's attendance to derive
  leave/late deductions, then computes net salary.

## API surface

See `routes/*.js` — endpoints match the original spec:
`/api/auth`, `/api/employees`, `/api/attendance`, `/api/leave`,
`/api/payroll`, `/api/locations`, `/api/dashboard`, `/api/reports`.

## File storage

Selfies are stored under `uploads/attendance` and served at
`/uploads/attendance/<filename>`. `middleware/upload.js` isolates all
storage logic — swap in S3/Cloudinary later by changing only that file
and setting `STORAGE_DRIVER` in `.env`.

## Not yet built here

This response covers the backend only. The Expo/React Native app
(check-in screen with camera + GPS, admin dashboard UI, etc.) is the
natural next step — say the word and I'll scaffold it against these
exact API routes.
