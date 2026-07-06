# AF-ATTENDANCE Mobile (Expo)

React Native mobile app for **AF-ATTENDANCE** — Attendance & Workforce Management. Compatible with **Expo Go**.

## Tech Stack

- Expo SDK 57 + Expo Router
- React Native Paper (Material Design)
- Expo Camera + Expo Location (GPS attendance)
- Axios + AsyncStorage (JWT auth with refresh tokens)

## Setup

```bash
cd viswam-mobile
npm install
```

### Configure API URL

Edit `app.json` → `expo.extra.apiUrl` and `uploadUrl`:

| Environment | apiUrl |
|-------------|--------|
| iOS Simulator | `http://localhost:5000/api` |
| Android Emulator | `http://10.0.2.2:5000/api` |
| Physical device (Expo Go) | `http://<YOUR-PC-LAN-IP>:5000/api` |

## Run

```bash
npm start
```

Scan the QR code with **Expo Go** on your phone.

## Features

### Employee
- Dashboard with today's attendance status
- GPS + live selfie check-in / check-out
- Attendance history (list + calendar views)
- Leave apply / cancel / track
- Payroll / payslip view
- Profile management

### Admin
- Dashboard with workforce stats & trends
- Employee CRUD
- Attendance management & regularization
- Leave approve / reject
- Payroll generation
- Office location management (GPS geofence)
- CSV / Excel report export
- Settings (dark mode, logout)

## Default Login

After running backend seed (`npm run seed` in `viswam-backend`):

- **Admin:** `admin@viswam.com` / `Admin@123`

Create employees via Admin → Employees.

## Project Structure

```
app/           Expo Router screens
components/    Reusable UI components
context/       Auth & theme providers
services/      API layer (axios)
hooks/         useLocation, useRefresh
utils/         Storage, formatters
constants/     Config, theme, enums
```
