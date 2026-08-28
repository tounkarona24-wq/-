import { Employee, AttendanceRecord, WorkplaceSettings, AdminUser, AttendanceStats, AttendanceSummaryItem, AuthSession, AttendanceStatus, LeaveRequest, LeaveStatus } from '../types';
import { getTodayDateString, evaluateCheckInStatus, getCurrentTimeString } from './khmerDate';

const STORAGE_KEYS = {
  EMPLOYEES: 'khmer_attendance_employees_v2',
  ATTENDANCE: 'khmer_attendance_records_v2',
  SETTINGS: 'khmer_attendance_settings_v2',
  AUTH: 'khmer_attendance_auth_v2',
  LEAVE_REQUESTS: 'khmer_attendance_leave_requests_v2',
};

// Initial Seed Employees in Khmer Workplace
export const SEED_EMPLOYEES: Employee[] = [
  {
    id: 'emp-001',
    empId: 'EMP-001',
    name: 'សុខ ចាន់ដារ៉ា (Sok Chandara)',
    department: 'ផ្នែកបច្ចេកវិទ្យា (IT)',
    position: 'ប្រធានផ្នែកអភិវឌ្ឍន៍កម្មវិធី (Lead Developer)',
    phone: '012 345 678',
    email: 'chandara.sok@workplace.kh',
    gender: 'ប្រុស',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    pinCode: '1234',
    joinedDate: '2023-01-15',
    status: 'ACTIVE',
  },
  {
    id: 'emp-002',
    empId: 'EMP-002',
    name: 'ជា ស្រីលីន (Chea Sreylin)',
    department: 'ផ្នែកធនធានមនុស្ស & រដ្ឋបាល (HR & Admin)',
    position: 'មន្ត្រីធនធានមនុស្សជាន់ខ្ពស់ (Senior HR Officer)',
    phone: '098 765 432',
    email: 'sreylin.chea@workplace.kh',
    gender: 'ស្រី',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    pinCode: '1234',
    joinedDate: '2023-03-10',
    status: 'ACTIVE',
  },
  {
    id: 'emp-003',
    empId: 'EMP-003',
    name: 'ហេង វិបុល (Heng Vibol)',
    department: 'ផ្នែកគណនេយ្យ (Accounting)',
    position: 'ប្រធានគណនេយ្យករ (Chief Accountant)',
    phone: '085 112 233',
    email: 'vibol.heng@workplace.kh',
    gender: 'ប្រុស',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    pinCode: '1234',
    joinedDate: '2022-11-01',
    status: 'ACTIVE',
  },
  {
    id: 'emp-004',
    empId: 'EMP-004',
    name: 'មាស សុផល (Meas Sophal)',
    department: 'ផ្នែកលក់ (Sales)',
    position: 'អ្នកគ្រប់គ្រងផ្នែកលក់ (Sales Manager)',
    phone: '077 889 900',
    email: 'sophal.meas@workplace.kh',
    gender: 'ប្រុស',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    pinCode: '1234',
    joinedDate: '2023-06-20',
    status: 'ACTIVE',
  },
  {
    id: 'emp-005',
    empId: 'EMP-005',
    name: 'កែវ រស្មី (Keo Reaksmey)',
    department: 'ផ្នែកទីផ្សារ (Marketing)',
    position: 'អ្នកឯកទេសទីផ្សារឌីជីថល (Digital Marketer)',
    phone: '096 334 455',
    email: 'reaksmey.keo@workplace.kh',
    gender: 'ស្រី',
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    pinCode: '1234',
    joinedDate: '2024-02-01',
    status: 'ACTIVE',
  },
  {
    id: 'emp-006',
    empId: 'EMP-006',
    name: 'អ៊ុំ សុធា (Oum Sothea)',
    department: 'ផ្នែករចនា (Design)',
    position: 'អ្នករចនា UI/UX (Product Designer)',
    phone: '010 445 566',
    email: 'sothea.oum@workplace.kh',
    gender: 'ប្រុស',
    avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    pinCode: '1234',
    joinedDate: '2024-01-10',
    status: 'ACTIVE',
  },
  {
    id: 'emp-007',
    empId: 'EMP-007',
    name: 'ឡុង ពិសិដ្ឋ (Long Piseth)',
    department: 'ផ្នែកបច្ចេកវិទ្យា (IT)',
    position: 'វិស្វករប្រព័ន្ធ Network (Network Engineer)',
    phone: '015 998 877',
    email: 'piseth.long@workplace.kh',
    gender: 'ប្រុស',
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    pinCode: '1234',
    joinedDate: '2024-05-15',
    status: 'ACTIVE',
  },
  {
    id: 'emp-008',
    empId: 'EMP-008',
    name: 'ប៉ែន ស្រីពៅ (Pen Sreypov)',
    department: 'ផ្នែកលក់ (Sales)',
    position: 'មន្ត្រីទំនាក់ទំនងអតិថិជន (Client Relations)',
    phone: '089 556 677',
    email: 'sreypov.pen@workplace.kh',
    gender: 'ស្រី',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    pinCode: '1234',
    joinedDate: '2024-04-01',
    status: 'ACTIVE',
  }
];

// Initial Seed Today's Attendance Records
export function getSeedAttendanceRecords(): AttendanceRecord[] {
  const today = getTodayDateString();
  return [
    {
      id: 'att-seed-1',
      date: today,
      empId: 'EMP-001',
      employeeName: 'សុខ ចាន់ដារ៉ា (Sok Chandara)',
      department: 'ផ្នែកបច្ចេកវិទ្យា (IT)',
      position: 'ប្រធានផ្នែកអភិវឌ្ឍន៍កម្មវិធី (Lead Developer)',
      checkIn: '07:48:20',
      checkOut: null,
      status: 'PRESENT',
      notes: 'មកធ្វើការទៀងទាត់',
    },
    {
      id: 'att-seed-2',
      date: today,
      empId: 'EMP-002',
      employeeName: 'ជា ស្រីលីន (Chea Sreylin)',
      department: 'ផ្នែកធនធានមនុស្ស & រដ្ឋបាល (HR & Admin)',
      position: 'មន្ត្រីធនធានមនុស្សជាន់ខ្ពស់ (Senior HR Officer)',
      checkIn: '07:55:10',
      checkOut: null,
      status: 'PRESENT',
      notes: '',
    },
    {
      id: 'att-seed-3',
      date: today,
      empId: 'EMP-003',
      employeeName: 'ហេង វិបុល (Heng Vibol)',
      department: 'ផ្នែកគណនេយ្យ (Accounting)',
      position: 'ប្រធានគណនេយ្យករ (Chief Accountant)',
      checkIn: '08:14:35',
      checkOut: null,
      status: 'LATE',
      notes: 'ស្ទះចរាចរណ៍',
    },
    {
      id: 'att-seed-4',
      date: today,
      empId: 'EMP-004',
      employeeName: 'មាស សុផល (Meas Sophal)',
      department: 'ផ្នែកលក់ (Sales)',
      position: 'អ្នកគ្រប់គ្រងផ្នែកលក់ (Sales Manager)',
      checkIn: '07:35:00',
      checkOut: '17:02:15',
      status: 'PRESENT',
      notes: '',
    },
    {
      id: 'att-seed-5',
      date: today,
      empId: 'EMP-005',
      employeeName: 'កែវ រស្មី (Keo Reaksmey)',
      department: 'ផ្នែកទីផ្សារ (Marketing)',
      position: 'អ្នកឯកទេសទីផ្សារឌីជីថល (Digital Marketer)',
      checkIn: '08:08:42',
      checkOut: null,
      status: 'LATE',
      notes: '',
    }
  ];
}

export const DEFAULT_SETTINGS: WorkplaceSettings = {
  companyName: 'ក្រុមហ៊ុន ឌីជីថល ថេកណូឡូជី ខេមបូឌា (Cambodia Digital Tech Co., Ltd.)',
  companySubtitle: 'ប្រព័ន្ធកត់ត្រាវត្តមានស្វ័យប្រវត្តិតាម QR Code',
  workStartTime: '08:00',
  workEndTime: '17:00',
  allowCameraSwitch: true,
  soundEnabled: true,
  hapticEnabled: true,
  officeLocation: {
    enabled: true,
    name: 'ការិយាល័យកណ្តាល - ភ្នំពេញ (Head Office)',
    latitude: 11.5564,
    longitude: 104.9282,
    radiusMeters: 150,
    address: 'មហាវិថីព្រះនរោត្តម សង្កាត់បឹងកេងកង១ រាជធានីភ្នំពេញ',
  },
  sharedQrCodeToken: 'STATION_MAIN_PHNOM_PENH_HQ',
};

/**
 * Storage Service layer designed with an abstracted interface
 * Easily swappable with Firebase Firestore or Supabase REST Client
 */
export class StorageService {
  // Employees
  static getEmployees(): Employee[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EMPLOYEES);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(SEED_EMPLOYEES));
        return SEED_EMPLOYEES;
      }
      const list: Employee[] = JSON.parse(data);
      // Ensure all employees have a default 4-digit PIN if not set
      let needsSave = false;
      const updatedList = list.map(emp => {
        if (!emp.pinCode || emp.pinCode.trim() === '') {
          needsSave = true;
          return { ...emp, pinCode: '1234' };
        }
        return emp;
      });
      if (needsSave) {
        localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(updatedList));
      }
      return updatedList;
    } catch {
      return SEED_EMPLOYEES;
    }
  }

  static getNextEmployeeId(): string {
    const employees = this.getEmployees();
    let maxNum = 0;
    for (const emp of employees) {
      const match = emp.empId.match(/^EMP-(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    }
    const nextNum = maxNum + 1;
    return `EMP-${nextNum.toString().padStart(3, '0')}`;
  }

  static saveEmployees(employees: Employee[]): void {
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  }

  static resetEmployeePin(id: string, newPin: string = '1234'): Employee {
    const employees = this.getEmployees();
    const index = employees.findIndex(e => e.id === id || e.empId === id);
    if (index === -1) throw new Error('រកមិនឃើញបុគ្គលិកនេះទេ');
    employees[index].pinCode = newPin;
    this.saveEmployees(employees);
    return employees[index];
  }

  static resetAllEmployeePins(defaultPin: string = '1234'): void {
    const employees = this.getEmployees().map(e => ({ ...e, pinCode: defaultPin }));
    this.saveEmployees(employees);
  }

  static addEmployee(emp: Omit<Employee, 'id'>): Employee {
    const employees = this.getEmployees();
    // Validate duplicate ID
    const exists = employees.some(e => e.empId.trim().toUpperCase() === emp.empId.trim().toUpperCase());
    if (exists) {
      throw new Error(`លេខសម្គាល់បុគ្គលិក "${emp.empId}" មានរួចហើយក្នុងប្រព័ន្ធ! សូមបញ្ចូលលេខផ្សេង។`);
    }

    const newEmp: Employee = {
      ...emp,
      id: `emp-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      empId: emp.empId.trim().toUpperCase(),
    };
    employees.push(newEmp);
    this.saveEmployees(employees);
    return newEmp;
  }

  static updateEmployee(id: string, updated: Partial<Employee>): Employee {
    const employees = this.getEmployees();
    const index = employees.findIndex(e => e.id === id);
    if (index === -1) throw new Error('រកមិនឃើញទិន្នន័យបុគ្គលិកនេះទេ');

    // Check duplicate empId if empId is being changed
    if (updated.empId && updated.empId !== employees[index].empId) {
      const exists = employees.some(e => e.id !== id && e.empId.trim().toUpperCase() === updated.empId!.trim().toUpperCase());
      if (exists) {
        throw new Error(`លេខសម្គាល់បុគ្គលិក "${updated.empId}" មានរួចហើយក្នុងប្រព័ន្ធ!`);
      }
    }

    employees[index] = { ...employees[index], ...updated };
    this.saveEmployees(employees);
    return employees[index];
  }

  static deleteEmployee(id: string): void {
    const employees = this.getEmployees().filter(e => e.id !== id);
    this.saveEmployees(employees);
  }

  // Attendance Records
  static getAttendanceRecords(): AttendanceRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ATTENDANCE);
      if (!data) {
        const seed = getSeedAttendanceRecords();
        localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(seed));
        return seed;
      }
      return JSON.parse(data);
    } catch {
      return getSeedAttendanceRecords();
    }
  }

  static saveAttendanceRecords(records: AttendanceRecord[]): void {
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(records));
  }

  /**
   * Process QR Scan logic:
   * 1. Find employee by empId
   * 2. Check if already has a record today
   *    - If NO record today -> Check In (Status calculated by 08:00 cutoff)
   *    - If HAS record but checkOut is null -> Check Out
   *    - If HAS record AND checkOut is not null -> Already fully scanned for today (prevent duplicate)
   */
  static processQrScan(
    scannedText: string,
    currentTimeStr: string,
    todayDateStr: string = getTodayDateString(),
    locationData?: {
      lat?: number;
      lng?: number;
      distanceMeters?: number;
      verified?: boolean;
    },
    scanMethod: 'SHARED_STATION_QR' | 'EMPLOYEE_BADGE_QR' | 'MANUAL' = 'EMPLOYEE_BADGE_QR',
    fallbackEmpId?: string
  ): {
    success: boolean;
    type: 'CHECK_IN' | 'CHECK_OUT' | 'ALREADY_COMPLETED' | 'NOT_FOUND' | 'ERROR';
    message: string;
    employee?: Employee;
    record?: AttendanceRecord;
  } {
    const employees = this.getEmployees();
    const cleanQuery = scannedText.trim();

    // Support direct ID ("EMP-001"), JSON payload format ({"empId":"EMP-001"}), URL query params, or station QR code
    let targetEmpId = cleanQuery;
    let actualScanMethod = scanMethod;

    try {
      if (cleanQuery.startsWith('{') && cleanQuery.endsWith('}')) {
        const parsed = JSON.parse(cleanQuery);
        if (parsed.empId) targetEmpId = parsed.empId;
      } else if (cleanQuery.includes('action=self-checkin') || cleanQuery.includes('station=') || cleanQuery.includes('checkin?')) {
        // Station QR code was scanned
        if (cleanQuery.includes('empId=')) {
          const match = cleanQuery.match(/[?&]empId=([^&]+)/i);
          if (match && match[1]) {
            targetEmpId = decodeURIComponent(match[1]);
          }
        } else if (fallbackEmpId) {
          targetEmpId = fallbackEmpId;
          actualScanMethod = 'SHARED_STATION_QR';
        }
      } else if (cleanQuery.includes('empId=')) {
        const match = cleanQuery.match(/[?&]empId=([^&]+)/i);
        if (match && match[1]) {
          targetEmpId = decodeURIComponent(match[1]);
        }
      }
    } catch {
      // Not JSON/URL, use raw text
    }

    const employee = employees.find(
      e => e.empId.toUpperCase() === targetEmpId.toUpperCase() || e.id === targetEmpId
    );

    if (!employee) {
      return {
        success: false,
        type: 'NOT_FOUND',
        message: `រកមិនឃើញបុគ្គលិកដែលមានលេខកូដ QR "${targetEmpId}" នេះទេ!`,
      };
    }

    if (employee.status === 'INACTIVE') {
      return {
        success: false,
        type: 'ERROR',
        message: `បុគ្គលិក "${employee.name}" បានផ្អាកដំណើរការគណនីក្នុងប្រព័ន្ធ។`,
        employee,
      };
    }

    const settings = this.getSettings();
    const records = this.getAttendanceRecords();

    const existingIndex = records.findIndex(
      r => r.date === todayDateStr && r.empId.toUpperCase() === employee.empId.toUpperCase()
    );

    if (existingIndex === -1) {
      // 1. FIRST SCAN OF THE DAY -> CHECK IN
      const status = evaluateCheckInStatus(currentTimeStr, settings.workStartTime);
      const newRecord: AttendanceRecord = {
        id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        date: todayDateStr,
        empId: employee.empId,
        employeeName: employee.name,
        department: employee.department,
        position: employee.position,
        checkIn: currentTimeStr,
        checkOut: null,
        status: status,
        scanMethod: scanMethod,
        locationVerified: locationData?.verified ?? (settings.officeLocation?.enabled ? true : false),
        locationLat: locationData?.lat,
        locationLng: locationData?.lng,
        locationDistanceMeters: locationData?.distanceMeters,
      };

      records.unshift(newRecord);
      this.saveAttendanceRecords(records);

      const statusKhmer = status === 'PRESENT' ? 'ទាន់ពេលវេលា (On Time)' : 'យឺតពេល (Late)';
      return {
        success: true,
        type: 'CHECK_IN',
        message: `បានកត់ត្រាវត្តមាន "ចូលធ្វើការ" ដោយជោគជ័យ! (${statusKhmer})`,
        employee,
        record: newRecord,
      };
    } else {
      // HAS RECORD TODAY
      const currentRecord = records[existingIndex];

      if (!currentRecord.checkOut) {
        // 2. SECOND SCAN OF THE DAY -> CHECK OUT
        currentRecord.checkOut = currentTimeStr;
        if (locationData) {
          currentRecord.locationLat = locationData.lat ?? currentRecord.locationLat;
          currentRecord.locationLng = locationData.lng ?? currentRecord.locationLng;
          currentRecord.locationDistanceMeters = locationData.distanceMeters ?? currentRecord.locationDistanceMeters;
          currentRecord.locationVerified = locationData.verified ?? currentRecord.locationVerified;
        }
        records[existingIndex] = currentRecord;
        this.saveAttendanceRecords(records);

        return {
          success: true,
          type: 'CHECK_OUT',
          message: `បានកត់ត្រាវត្តមាន "ចេញពីធ្វើការ" ដោយជោគជ័យ!`,
          employee,
          record: currentRecord,
        };
      } else {
        // 3. THIRD+ SCAN -> PREVENT DUPLICATE
        return {
          success: false,
          type: 'ALREADY_COMPLETED',
          message: `បុគ្គលិក "${employee.name}" បានស្កេនចូលម៉ោង ${currentRecord.checkIn} និងចេញម៉ោង ${currentRecord.checkOut} រួចរាល់ហើយសម្រាប់ថ្ងៃនេះ!`,
          employee,
          record: currentRecord,
        };
      }
    }
  }

  // Convenient 1-Tap Check-In and Check-Out helpers
  static recordCheckIn(
    empId: string,
    scanMethod: 'SHARED_STATION_QR' | 'EMPLOYEE_BADGE_QR' | 'MANUAL' = 'MANUAL',
    notes?: string,
    locationData?: {
      lat?: number;
      lng?: number;
      distanceMeters?: number;
      verified?: boolean;
    }
  ): {
    success: boolean;
    type: 'CHECK_IN' | 'CHECK_OUT' | 'ALREADY_COMPLETED' | 'NOT_FOUND' | 'ERROR';
    message: string;
    employee?: Employee;
    record?: AttendanceRecord;
    status?: AttendanceStatus;
  } {
    const result = this.processQrScan(empId, getCurrentTimeString(), getTodayDateString(), locationData, scanMethod);
    if (result.success && result.record && notes) {
      result.record.notes = notes;
      const records = this.getAttendanceRecords();
      const idx = records.findIndex(r => r.id === result.record?.id);
      if (idx !== -1) {
        records[idx] = result.record;
        this.saveAttendanceRecords(records);
      }
    }
    return {
      ...result,
      status: result.record?.status,
    };
  }

  static recordCheckOut(
    empId: string,
    notes?: string
  ): {
    success: boolean;
    type: 'CHECK_IN' | 'CHECK_OUT' | 'ALREADY_COMPLETED' | 'NOT_FOUND' | 'ERROR';
    message: string;
    employee?: Employee;
    record?: AttendanceRecord;
  } {
    const result = this.processQrScan(empId, getCurrentTimeString(), getTodayDateString(), undefined, 'MANUAL');
    if (result.success && result.record && notes) {
      result.record.notes = notes;
      const records = this.getAttendanceRecords();
      const idx = records.findIndex(r => r.id === result.record?.id);
      if (idx !== -1) {
        records[idx] = result.record;
        this.saveAttendanceRecords(records);
      }
    }
    return result;
  }

  // Calculate stats for any given date
  static getStatsForDate(dateStr: string = getTodayDateString()): AttendanceStats {
    const employees = this.getEmployees().filter(e => e.status === 'ACTIVE');
    const records = this.getAttendanceRecords().filter(r => r.date === dateStr);

    const totalEmployees = employees.length;
    let onTimeToday = 0;
    let lateToday = 0;

    records.forEach(r => {
      if (r.status === 'PRESENT') onTimeToday++;
      else if (r.status === 'LATE') lateToday++;
    });

    const presentToday = onTimeToday + lateToday;
    const absentToday = Math.max(0, totalEmployees - presentToday);
    const attendanceRate = totalEmployees > 0 ? Math.round((presentToday / totalEmployees) * 100) : 0;

    return {
      totalEmployees,
      presentToday,
      lateToday,
      absentToday,
      onTimeToday,
      attendanceRate,
    };
  }

  // Get full merged attendance table for a given date (including absentees)
  static getSummaryListForDate(dateStr: string = getTodayDateString()): AttendanceSummaryItem[] {
    const employees = this.getEmployees().filter(e => e.status === 'ACTIVE');
    const records = this.getAttendanceRecords().filter(r => r.date === dateStr);

    return employees.map(emp => {
      const record = records.find(r => r.empId.toUpperCase() === emp.empId.toUpperCase());
      if (record) {
        return {
          empId: emp.empId,
          name: emp.name,
          department: emp.department,
          position: emp.position,
          avatarUrl: emp.avatarUrl,
          date: dateStr,
          checkIn: record.checkIn,
          checkOut: record.checkOut,
          status: record.status,
          recordId: record.id,
        };
      } else {
        return {
          empId: emp.empId,
          name: emp.name,
          department: emp.department,
          position: emp.position,
          avatarUrl: emp.avatarUrl,
          date: dateStr,
          checkIn: null,
          checkOut: null,
          status: 'ABSENT',
        };
      }
    });
  }

  // Settings
  static getSettings(): WorkplaceSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
        return DEFAULT_SETTINGS;
      }
      const parsed = JSON.parse(data);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        officeLocation: {
          ...DEFAULT_SETTINGS.officeLocation,
          ...(parsed.officeLocation || {}),
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  static saveSettings(settings: WorkplaceSettings): void {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  // Auth & Session Management
  static getAuth(): AdminUser {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.AUTH);
      if (!data) {
        return {
          username: 'admin',
          name: 'អ្នកគ្រប់គ្រងប្រព័ន្ធ (System Admin)',
          role: 'Administrator',
          isAuthenticated: false,
        };
      }
      const parsed = JSON.parse(data);
      if (parsed.role === 'EMPLOYEE') {
        return {
          username: parsed.employee?.empId || 'employee',
          name: parsed.employee?.name || 'បុគ្គលិក',
          role: 'Employee',
          isAuthenticated: parsed.isAuthenticated ?? true,
        };
      }
      return parsed.adminUser || parsed;
    } catch {
      return {
        username: 'admin',
        name: 'អ្នកគ្រប់គ្រងប្រព័ន្ធ (System Admin)',
        role: 'Administrator',
        isAuthenticated: false,
      };
    }
  }

  static setAuth(auth: AdminUser): void {
    const session: AuthSession = {
      role: 'ADMIN',
      isAuthenticated: auth.isAuthenticated,
      adminUser: auth,
    };
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(session));
  }

  static getAuthSession(): AuthSession {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.AUTH);
      if (!data) {
        return {
          role: 'ADMIN',
          isAuthenticated: false,
        };
      }
      const parsed = JSON.parse(data);
      if (parsed.username && !parsed.role) {
        // legacy format
        return {
          role: 'ADMIN',
          isAuthenticated: parsed.isAuthenticated ?? false,
          adminUser: parsed,
        };
      }
      return parsed;
    } catch {
      return {
        role: 'ADMIN',
        isAuthenticated: false,
      };
    }
  }

  static setAuthSession(session: AuthSession): void {
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(session));
  }

  static loginAsEmployee(employee: Employee): AuthSession {
    const session: AuthSession = {
      role: 'EMPLOYEE',
      isAuthenticated: true,
      employee,
      loginTime: new Date().toISOString(),
    };
    this.setAuthSession(session);
    return session;
  }

  static logout(): void {
    const session: AuthSession = {
      role: 'ADMIN',
      isAuthenticated: false,
    };
    this.setAuthSession(session);
  }

  // Leave Requests Management
  static getLeaveRequests(): LeaveRequest[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LEAVE_REQUESTS);
      if (!data) {
        const seedLeaves: LeaveRequest[] = [
          {
            id: 'leave-001',
            empId: 'EMP-005',
            employeeName: 'កែវ រស្មី (Keo Reaksmey)',
            department: 'ផ្នែកទីផ្សារ (Marketing)',
            leaveType: 'ច្បាប់ឈឺ (Sick Leave)',
            startDate: getTodayDateString(),
            endDate: getTodayDateString(),
            reason: 'មានអាការៈគ្រុនក្តៅ សម្រាកព្យាបាលតាមវេជ្ជបញ្ជា',
            status: 'PENDING',
            requestedAt: new Date().toISOString(),
          },
          {
            id: 'leave-002',
            empId: 'EMP-004',
            employeeName: 'មាស សុផល (Meas Sophal)',
            department: 'ផ្នែកលក់ (Sales)',
            leaveType: 'បេសកកម្មក្រៅ (External Mission)',
            startDate: getTodayDateString(),
            endDate: getTodayDateString(),
            reason: 'ជួបពិភាក្សាការងារជាមួយដៃគូពាណិជ្ជកម្មនៅខេត្តសៀមរាប',
            status: 'APPROVED',
            requestedAt: new Date(Date.now() - 86400000).toISOString(),
            reviewedBy: 'Admin',
            reviewedAt: new Date(Date.now() - 43200000).toISOString(),
            reviewComment: 'បានឯកភាពតាមសំណើ',
          }
        ];
        localStorage.setItem(STORAGE_KEYS.LEAVE_REQUESTS, JSON.stringify(seedLeaves));
        return seedLeaves;
      }
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  static saveLeaveRequests(requests: LeaveRequest[]): void {
    localStorage.setItem(STORAGE_KEYS.LEAVE_REQUESTS, JSON.stringify(requests));
  }

  static createLeaveRequest(data: Omit<LeaveRequest, 'id' | 'status' | 'requestedAt'>): LeaveRequest {
    const requests = this.getLeaveRequests();
    const newRequest: LeaveRequest = {
      ...data,
      id: `leave-${Date.now()}`,
      status: 'PENDING',
      requestedAt: new Date().toISOString(),
    };
    requests.unshift(newRequest);
    this.saveLeaveRequests(requests);
    return newRequest;
  }

  static updateLeaveRequestStatus(
    id: string, 
    status: LeaveStatus, 
    reviewedBy: string = 'Admin', 
    reviewComment?: string
  ): boolean {
    const requests = this.getLeaveRequests();
    const idx = requests.findIndex(r => r.id === id);
    if (idx !== -1) {
      requests[idx] = {
        ...requests[idx],
        status,
        reviewedBy,
        reviewedAt: new Date().toISOString(),
        reviewComment: reviewComment || (status === 'APPROVED' ? 'បានអនុម័តដោយជោគជ័យ' : 'មិនត្រូវបានអនុម័ត'),
      };
      this.saveLeaveRequests(requests);
      return true;
    }
    return false;
  }

  static getEmployeeLeaveRequests(empId: string): LeaveRequest[] {
    const requests = this.getLeaveRequests();
    return requests.filter(r => r.empId.toUpperCase() === empId.toUpperCase());
  }

  static getCurrentAdminUser(): AdminUser | undefined {
    const session = this.getAuthSession();
    return session.role === 'ADMIN' ? session.adminUser : undefined;
  }

  static getCurrentEmployee(): Employee | undefined {
    const session = this.getAuthSession();
    return session.role === 'EMPLOYEE' ? session.employee : undefined;
  }

  // Factory Reset
  static resetToDemo(): void {
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(SEED_EMPLOYEES));
    localStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(getSeedAttendanceRecords()));
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    localStorage.removeItem(STORAGE_KEYS.LEAVE_REQUESTS);
  }
}
