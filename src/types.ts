export type Department = 
  | 'ផ្នែកបច្ចេកវិទ្យា (IT)' 
  | 'ផ្នែកគណនេយ្យ (Accounting)' 
  | 'ផ្នែកលក់ (Sales)' 
  | 'ផ្នែកទីផ្សារ (Marketing)' 
  | 'ផ្នែកធនធានមនុស្ស & រដ្ឋបាល (HR & Admin)' 
  | 'ផ្នែករចនា (Design)'
  | 'ផ្នែកប្រតិបត្តិការ (Operations)';

export interface Employee {
  id: string; // internal UUID or unique key
  empId: string; // e.g., EMP-001, EMP-002
  name: string; // Khmer / Latin name
  department: Department | string;
  position: string;
  phone?: string;
  email?: string;
  gender?: 'ប្រុស' | 'ស្រី' | 'ផ្សេងៗ';
  avatarUrl?: string;
  pinCode?: string; // 4-digit security PIN for employee login
  joinedDate: string; // YYYY-MM-DD
  status: 'ACTIVE' | 'INACTIVE';
}

export type LeaveType = 'ច្បាប់ឈឺ (Sick Leave)' | 'ច្បាប់ប្រចាំឆ្នាំ (Annual Leave)' | 'ច្បាប់ផ្ទាល់ខ្លួន (Personal Leave)' | 'បេសកកម្មក្រៅ (External Mission)' | 'ផ្សេងៗ (Other)';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LeaveRequest {
  id: string;
  empId: string;
  employeeName: string;
  department: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  requestedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewComment?: string;
}

export type AttendanceStatus = 'PRESENT' | 'LATE' | 'ABSENT';

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  empId: string;
  employeeName: string;
  department: string;
  position: string;
  checkIn: string; // e.g., "07:52:14" or ISO
  checkOut: string | null; // e.g., "17:05:32" or null
  status: AttendanceStatus;
  workDurationMinutes?: number;
  notes?: string;
  scanMethod?: 'SHARED_STATION_QR' | 'EMPLOYEE_BADGE_QR' | 'MANUAL';
  locationVerified?: boolean;
  locationLat?: number;
  locationLng?: number;
  locationDistanceMeters?: number;
}

export interface AttendanceSummaryItem {
  empId: string;
  name: string;
  department: string;
  position: string;
  avatarUrl?: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: AttendanceStatus;
  recordId?: string;
  scanMethod?: 'SHARED_STATION_QR' | 'EMPLOYEE_BADGE_QR' | 'MANUAL';
  locationDistanceMeters?: number;
}

export interface AttendanceStats {
  totalEmployees: number;
  presentToday: number;
  lateToday: number;
  absentToday: number;
  onTimeToday: number;
  attendanceRate: number; // percentage (0-100)
}

export interface OfficeLocation {
  enabled: boolean;
  name: string; // e.g. "ការិយាល័យកណ្តាល (Headquarters)"
  latitude: number; // e.g. 11.5564
  longitude: number; // e.g. 104.9282
  radiusMeters: number; // e.g. 100 meters
  address?: string;
}

export interface WorkplaceSettings {
  companyName: string;
  companySubtitle: string;
  workStartTime: string; // e.g., "08:00"
  workEndTime: string; // e.g., "17:00"
  allowCameraSwitch: boolean;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  officeLocation: OfficeLocation;
  sharedQrCodeToken?: string;
}

export type UserRole = 'ADMIN' | 'EMPLOYEE';

export interface AuthSession {
  role: UserRole;
  isAuthenticated: boolean;
  adminUser?: AdminUser;
  employee?: Employee;
  loginTime?: string;
}

export interface AdminUser {
  username: string;
  name: string;
  role: string;
  isAuthenticated: boolean;
  lastLogin?: string;
}

export type ActiveTab = 
  | 'dashboard'
  | 'scanner'
  | 'shared-qr'
  | 'register'
  | 'employees'
  | 'reports'
  | 'id-cards'
  | 'settings';
