import React, { useState } from 'react';
import { 
  FileText, 
  Calendar, 
  Search, 
  Filter, 
  Download, 
  Printer, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  UserX, 
  PlusCircle, 
  X,
  Building,
  RotateCcw
} from 'lucide-react';
import { AttendanceRecord, Employee, Department } from '../types';
import { StorageService } from '../utils/storage';
import { exportAttendanceToCsv } from '../utils/exportCsv';
import { getTodayDateString, calculateDurationString, evaluateCheckInStatus } from '../utils/khmerDate';

interface AttendanceReportViewProps {
  records: AttendanceRecord[];
  employees: Employee[];
  onRefresh: () => void;
}

export const AttendanceReportView: React.FC<AttendanceReportViewProps> = ({
  records,
  employees,
  onRefresh,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  // Manual record form
  const [manualEmpId, setManualEmpId] = useState(employees[0]?.empId || '');
  const [manualDate, setManualDate] = useState(getTodayDateString());
  const [manualCheckIn, setManualCheckIn] = useState('07:50:00');
  const [manualCheckOut, setManualCheckOut] = useState('17:00:00');
  const [manualNotes, setManualNotes] = useState('');

  // Merge records for the selected date with absentees if a single date is picked
  // Or show all historical records if selectedDate is cleared
  const activeEmployees = employees.filter(e => e.status === 'ACTIVE');

  let displayItems: {
    id?: string;
    date: string;
    empId: string;
    employeeName: string;
    department: string;
    position: string;
    checkIn: string | null;
    checkOut: string | null;
    status: 'PRESENT' | 'LATE' | 'ABSENT';
    notes?: string;
    scanMethod?: 'EMPLOYEE_QR' | 'SHARED_STATION_QR' | 'MANUAL_ADMIN';
    locationDistanceMeters?: number;
    locationVerified?: boolean;
  }[] = [];

  if (selectedDate) {
    // Show complete status for selected day (Present, Late, and Absent calculated)
    const dateRecords = records.filter(r => r.date === selectedDate);

    displayItems = activeEmployees.map(emp => {
      const rec = dateRecords.find(r => r.empId.toUpperCase() === emp.empId.toUpperCase());
      if (rec) {
        return {
          id: rec.id,
          date: rec.date,
          empId: emp.empId,
          employeeName: emp.name,
          department: emp.department,
          position: emp.position,
          checkIn: rec.checkIn,
          checkOut: rec.checkOut,
          status: rec.status,
          notes: rec.notes,
          scanMethod: rec.scanMethod,
          locationDistanceMeters: rec.locationDistanceMeters,
          locationVerified: rec.locationVerified,
        };
      } else {
        return {
          date: selectedDate,
          empId: emp.empId,
          employeeName: emp.name,
          department: emp.department,
          position: emp.position,
          checkIn: null,
          checkOut: null,
          status: 'ABSENT',
          notes: 'អវត្តមាន (No Record)',
          scanMethod: undefined,
          locationDistanceMeters: undefined,
          locationVerified: undefined,
        };
      }
    });
  } else {
    // Show all historic records
    displayItems = records.map(r => ({
      id: r.id,
      date: r.date,
      empId: r.empId,
      employeeName: r.employeeName,
      department: r.department,
      position: r.position,
      checkIn: r.checkIn,
      checkOut: r.checkOut,
      status: r.status,
      notes: r.notes,
      scanMethod: r.scanMethod,
      locationDistanceMeters: r.locationDistanceMeters,
      locationVerified: r.locationVerified,
    }));
  }

  // Filter items
  const filteredItems = displayItems.filter(item => {
    const matchesSearch = 
      item.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.empId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.position.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    const matchesDept = departmentFilter === 'ALL' || item.department === departmentFilter;

    return matchesSearch && matchesStatus && matchesDept;
  });

  // Export
  const handleExport = () => {
    const filename = selectedDate 
      ? `របាយការណ៍វត្តមាន-${selectedDate}.csv` 
      : `ប្រវត្តិវត្តមានបុគ្គលិក-សរុប.csv`;
    exportAttendanceToCsv(filteredItems as any, filename);
  };

  // Save manual attendance
  const handleSaveManualRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.empId === manualEmpId);
    if (!emp) return;

    const status = evaluateCheckInStatus(manualCheckIn);
    const newRecord: AttendanceRecord = {
      id: `att-manual-${Date.now()}`,
      date: manualDate,
      empId: emp.empId,
      employeeName: emp.name,
      department: emp.department,
      position: emp.position,
      checkIn: manualCheckIn,
      checkOut: manualCheckOut || null,
      status: status,
      notes: manualNotes || 'បញ្ចូលដោយ Admin ដោយផ្ទាល់',
    };

    const currentRecords = StorageService.getAttendanceRecords();
    // Replace if exists for that date
    const existingIndex = currentRecords.findIndex(r => r.date === manualDate && r.empId === emp.empId);
    if (existingIndex >= 0) {
      currentRecords[existingIndex] = newRecord;
    } else {
      currentRecords.unshift(newRecord);
    }

    StorageService.saveAttendanceRecords(currentRecords);
    setIsManualModalOpen(false);
    onRefresh();
  };

  // Departments for dropdown
  const departments = Array.from(new Set(employees.map(e => e.department)));

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <span>របាយការណ៍ប្រវត្តិវត្តមាន (Attendance Reports)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            ពិនិត្យមើលវត្តមានតាមកាលបរិច្ឆេទ ផ្នែក ស្ថានភាព និងទាញយកជាឯកសារ Excel/CSV
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsManualModalOpen(true)}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3.5 py-2 rounded-lg text-xs border border-slate-200 transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-blue-600" />
            <span>កត់ត្រាដោយផ្ទាល់</span>
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg text-xs shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>ទាញយក Excel / CSV</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 font-semibold px-3 py-2 rounded-lg text-xs border border-slate-200 shadow-xs transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>បោះពុម្ព (Print)</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 shadow-sm">
        
        {/* Date Picker */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            ជ្រើសរើសកាលបរិច្ឆេទ (Date)
          </label>
          <div className="relative">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
            />
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate('')}
                title="បង្ហាញគ្រប់កាលបរិច្ឆេទទាំងអស់"
                className="absolute right-8 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Search */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            ស្វែងរកឈ្មោះ ឬ ID
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ឈ្មោះ, ID, តួនាទី..."
              className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Department Filter */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            ផ្នែក/ដេប៉ាតឺម៉ង់ (Department)
          </label>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white"
          >
            <option value="ALL">គ្រប់ផ្នែកទាំងអស់ (All)</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            ស្ថានភាពវត្តមាន (Status)
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white"
          >
            <option value="ALL">គ្រប់ស្ថានភាពទាំងអស់</option>
            <option value="PRESENT">វត្តមានទាន់ពេល (Present)</option>
            <option value="LATE">មកយឺត (Late)</option>
            <option value="ABSENT">អវត្តមាន (Absent)</option>
          </select>
        </div>

      </div>

      {/* Results Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-4">កាលបរិច្ឆេទ</th>
                <th className="py-3.5 px-4">លេខសម្គាល់ (ID)</th>
                <th className="py-3.5 px-4">គោត្តនាម-នាម</th>
                <th className="py-3.5 px-4 hidden md:table-cell">ផ្នែក/ដេប៉ាតឺម៉ង់</th>
                <th className="py-3.5 px-4">ម៉ោងចូល (In)</th>
                <th className="py-3.5 px-4">ម៉ោងចេញ (Out)</th>
                <th className="py-3.5 px-4 hidden lg:table-cell">ថិរវេលាធ្វើការ</th>
                <th className="py-3.5 px-4 text-center">ស្ថានភាព</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                    មិនមានទិន្នន័យវត្តមានត្រូវនឹងលក្ខខណ្ឌស្វែងរកទេ
                  </td>
                </tr>
              ) : (
                filteredItems.map((item, index) => (
                  <tr key={`${item.empId}-${item.date}-${index}`} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Date */}
                    <td className="py-3 px-4 font-mono text-slate-700 text-xs whitespace-nowrap">
                      {item.date}
                    </td>

                    {/* ID */}
                    <td className="py-3 px-4 font-mono font-bold text-blue-600">
                      {item.empId}
                    </td>

                    {/* Name */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{item.employeeName}</div>
                      {item.scanMethod === 'SHARED_STATION_QR' && (
                        <div className="flex items-center gap-1 text-[10px] text-blue-600 font-medium mt-0.5">
                          <span className="px-1.5 py-0.2 rounded bg-blue-50 border border-blue-200">QR ស្កេនរួម</span>
                          {item.locationDistanceMeters !== undefined && (
                            <span className="text-slate-500 font-mono">({Math.round(item.locationDistanceMeters)}m)</span>
                          )}
                        </div>
                      )}
                    </td>

                    {/* Department */}
                    <td className="py-3 px-4 hidden md:table-cell text-slate-600 text-xs">
                      {item.department}
                    </td>

                    {/* Check In */}
                    <td className="py-3 px-4 font-mono">
                      {item.checkIn ? (
                        <span className="text-emerald-700 font-bold text-xs bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {item.checkIn}
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    {/* Check Out */}
                    <td className="py-3 px-4 font-mono">
                      {item.checkOut ? (
                        <span className="text-blue-700 font-bold text-xs bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {item.checkOut}
                        </span>
                      ) : (
                        <span className="text-slate-400">
                          {item.checkIn ? 'មិនទាន់ចេញ' : '-'}
                        </span>
                      )}
                    </td>

                    {/* Working Duration */}
                    <td className="py-3 px-4 hidden lg:table-cell text-slate-500 text-xs font-mono">
                      {item.checkIn && item.checkOut 
                        ? calculateDurationString(item.checkIn, item.checkOut)
                        : '-'
                      }
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4 text-center">
                      {item.status === 'PRESENT' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wide">
                          <CheckCircle2 className="w-3 h-3" />
                          ទាន់ពេល
                        </span>
                      )}
                      {item.status === 'LATE' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 uppercase tracking-wide">
                          <Clock className="w-3 h-3" />
                          មកយឺត
                        </span>
                      )}
                      {item.status === 'ABSENT' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 uppercase tracking-wide">
                          <UserX className="w-3 h-3" />
                          អវត្តមាន
                        </span>
                      )}
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: MANUAL ATTENDANCE ENTRY */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xl">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-blue-600" />
                <span>កត់ត្រាវត្តមានដោយផ្ទាល់ (Manual Attendance)</span>
              </h3>
              <button
                onClick={() => setIsManualModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveManualRecord} className="p-6 space-y-4">
              
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ជ្រើសរើសបុគ្គលិក (Employee)
                </label>
                <select
                  value={manualEmpId}
                  onChange={(e) => setManualEmpId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                  required
                >
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.empId}>
                      {emp.empId} - {emp.name} ({emp.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  កាលបរិច្ឆេទ (Date)
                </label>
                <input
                  type="date"
                  value={manualDate}
                  onChange={(e) => setManualDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ម៉ោងចូល (Check In)
                  </label>
                  <input
                    type="time"
                    step="1"
                    value={manualCheckIn}
                    onChange={(e) => setManualCheckIn(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 focus:bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ម៉ោងចេញ (Check Out)
                  </label>
                  <input
                    type="time"
                    step="1"
                    value={manualCheckOut}
                    onChange={(e) => setManualCheckOut(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  កំណត់សម្គាល់ (Notes)
                </label>
                <input
                  type="text"
                  value={manualNotes}
                  onChange={(e) => setManualNotes(e.target.value)}
                  placeholder="ឧទាហរណ៍៖ ភ្លេចកាត, សុំច្បាប់ពេលព្រឹក..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-sm"
                >
                  រក្សាទុកវត្តមាន
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
