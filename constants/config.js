import Constants from 'expo-constants';

/**
 * API base URL — update `extra.apiUrl` in app.json for your environment.
 * - Android emulator: http://10.0.2.2:5000/api
 * - iOS simulator: http://localhost:5000/api
 * - Physical device (Expo Go): http://<your-computer-LAN-IP>:5000/api
 */
const apiUrl = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:5000/api';
const uploadUrl = Constants.expoConfig?.extra?.uploadUrl || apiUrl.replace(/\/api$/, '');

export const API_BASE_URL = apiUrl;
export const UPLOAD_BASE_URL = uploadUrl;

export const ROLES = {
  ADMIN: 'admin',
  EMPLOYEE: 'employee',
};

export const ATTENDANCE_STATUS = {
  present: { label: 'Present', color: '#2E7D32' },
  absent: { label: 'Absent', color: '#C62828' },
  leave: { label: 'Leave', color: '#1565C0' },
  half_day: { label: 'Half Day', color: '#EF6C00' },
  late: { label: 'Late', color: '#F9A825' },
};

export const LEAVE_TYPES = [
  { value: 'casual', label: 'Casual' },
  { value: 'sick', label: 'Sick' },
  { value: 'paid', label: 'Paid' },
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'emergency', label: 'Emergency' },
  { value: 'wfh', label: 'Work From Home' },
  { value: 'half_day', label: 'Half Day' },
];

export const LEAVE_STATUS = {
  pending: { label: 'Pending', color: '#F9A825' },
  approved: { label: 'Approved', color: '#2E7D32' },
  rejected: { label: 'Rejected', color: '#C62828' },
  cancelled: { label: 'Cancelled', color: '#757575' },
};
