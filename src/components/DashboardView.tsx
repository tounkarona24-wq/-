import React, { useState } from 'react';
import { 
  Users, 
  UserCheck, 
  Clock, 
  UserX, 
  Search, 
  Filter, 
  Download, 
  QrCode, 
  ArrowUpRight, 
  CheckCircle2, 
  AlertCircle, 
  Calendar,
  Building,
  TrendingUp,
  UserPlus
} from 'lucide-react';
import { AttendanceStats, AttendanceSummaryItem, WorkplaceSettings } from '../types';
import { exportAttendanceToCsv } from '../utils/exportCsv';
import { formatKhmerDate, getCurrentTimeString, getTodayDateString } from '../utils/khmerDate';

interface DashboardViewProps {
  stats: AttendanceStats;
  todaySummaryList: AttendanceSummaryItem[];
  settings: WorkplaceSettings;
  onOpenScanner: () => void;
  onNavigateToReports: () => void;
  onNavigateToEmployees: () => void;
  onNavigateToSharedQr?: () => void;
  onNavigateToRegister?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  todaySummaryList,
  settings,
  onOpenScanner,
  onNavigateToReports,
  onNavigateToEmployees,
  onNavigateToSharedQr,
  onNavigateToRegister,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PRESENT' | 'LATE' | 'ABSENT'>('ALL');
  const [departmentFilter, setDepartmentFilter] = useState<string>('ALL');

  // Unique departments from the summary list
  const departments = Array.from(new Set(todaySummaryList.map(item => item.department)));

  // Filtered today's list
  const filteredList = todaySummaryList.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.empId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.position.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    const matchesDept = departmentFilter === 'ALL' || item.department === departmentFilter;

    return matchesSearch && matchesStatus && matchesDept;
  });

  const handleExportToday = () => {
    exportAttendanceToCsv(filteredList, `វត្តមានថ្ងៃនេះ-${getTodayDateString()}.csv`);
  };

  const absentList = todaySummaryList.filter(item => item.status === 'ABSENT');

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Banner with Today Date and Quick Actions */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold mb-2">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formatKhmerDate()}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            ផ្ទាំងព័ត៌មានវត្តមានការងារប្រចាំថ្ងៃ
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-xl">
            តាមដានវត្តមាន ម៉ោងចូល និងម៉ោងចេញរបស់បុគ្គលិកទាំងអស់តាមរយៈ QR Code ក្នុងពេលជាក់ស្តែង (Real-Time)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onNavigateToRegister && (
            <button
              type="button"
              onClick={onNavigateToRegister}
              className="flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold px-3.5 py-2.5 rounded-lg text-xs sm:text-sm border border-indigo-200 shadow-2xs transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-indigo-600" />
              <span>+ ចុះឈ្មោះបុគ្គលិក</span>
            </button>
          )}

          {onNavigateToSharedQr && (
            <button
              type="button"
              onClick={onNavigateToSharedQr}
              className="flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold px-3.5 py-2.5 rounded-lg text-xs sm:text-sm border border-blue-200 shadow-xs transition-all cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-blue-600" />
              <span>QR រួម & Kiosk</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenScanner}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 rounded-lg text-xs sm:text-sm shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            <QrCode className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
            <span>បើកស្កេនកាមេរ៉ា</span>
          </button>

          <button
            type="button"
            onClick={handleExportToday}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 font-semibold px-3.5 py-2.5 rounded-lg text-xs sm:text-sm border border-slate-200 shadow-xs transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>ទាញយក CSV</span>
          </button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Employees */}
        <div 
          onClick={onNavigateToEmployees}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-slate-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              សរុបបុគ្គលិក
            </span>
            <div className="p-2 rounded-lg bg-slate-100 text-slate-700 group-hover:scale-105 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-slate-900 font-mono">
              {stats.totalEmployees}
            </h3>
            <span className="text-xs text-slate-400 font-medium">នាក់</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">បុគ្គលិកសកម្មក្នុងក្រុមហ៊ុន</p>
        </div>

        {/* Card 2: Present On-Time */}
        <div 
          onClick={() => setStatusFilter('PRESENT')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-emerald-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              វត្តមានទាន់ពេល
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 group-hover:scale-105 transition-transform">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-emerald-600 font-mono">
              {stats.onTimeToday}
            </h3>
            <span className="text-xs text-slate-400 font-medium">នាក់</span>
            <span className="ml-auto text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
              {stats.totalEmployees > 0 ? Math.round((stats.onTimeToday / stats.totalEmployees) * 100) : 0}%
            </span>
          </div>
          <p className="text-[11px] text-emerald-600 mt-1 font-medium">ចូលមុនឬត្រឹម {settings.workStartTime}</p>
        </div>

        {/* Card 3: Late Today */}
        <div 
          onClick={() => setStatusFilter('LATE')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-amber-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              មកយឺត (Late)
            </span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600 group-hover:scale-105 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-amber-500 font-mono">
              {stats.lateToday}
            </h3>
            <span className="text-xs text-slate-400 font-medium">នាក់</span>
            <span className="ml-auto text-[10px] font-mono font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
              {stats.totalEmployees > 0 ? Math.round((stats.lateToday / stats.totalEmployees) * 100) : 0}%
            </span>
          </div>
          <p className="text-[11px] text-amber-600 mt-1 font-medium">ចូលក្រោយម៉ោង {settings.workStartTime}</p>
        </div>

        {/* Card 4: Absent Today */}
        <div 
          onClick={() => setStatusFilter('ABSENT')}
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-rose-300 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              អវត្តមាន (Absent)
            </span>
            <div className="p-2 rounded-lg bg-rose-50 text-rose-600 group-hover:scale-105 transition-transform">
              <UserX className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold text-rose-500 font-mono">
              {stats.absentToday}
            </h3>
            <span className="text-xs text-slate-400 font-medium">នាក់</span>
            <span className="ml-auto text-[10px] font-mono font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
              {stats.totalEmployees > 0 ? Math.round((stats.absentToday / stats.totalEmployees) * 100) : 0}%
            </span>
          </div>
          <p className="text-[11px] text-rose-600 mt-1 font-medium">មិនទាន់មានទិន្នន័យស្កេនថ្ងៃនេះ</p>
        </div>

      </div>

      {/* Main Table: Today's Attendance Real-Time Board */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Table Controls & Filter Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              តារាងវត្តមានប្រចាំថ្ងៃ ({getTodayDateString()})
            </h3>
            <p className="text-xs text-slate-500">
              បង្ហាញបុគ្គលិកសរុប {filteredList.length} / {todaySummaryList.length} នាក់
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Search Input */}
            <div className="relative min-w-[200px] flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ស្វែងរកតាមឈ្មោះ, ID, តួនាទី..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            {/* Department Filter */}
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white"
            >
              <option value="ALL">គ្រប់ផ្នែកទាំងអស់ (All Dept)</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>

            {/* Status Filter Chips */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setStatusFilter('ALL')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  statusFilter === 'ALL'
                    ? 'bg-white text-slate-900 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ទាំងអស់
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('PRESENT')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  statusFilter === 'PRESENT'
                    ? 'bg-emerald-600 text-white font-bold shadow-xs'
                    : 'text-emerald-700 hover:bg-emerald-50'
                }`}
              >
                ទាន់ពេល ({stats.onTimeToday})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('LATE')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  statusFilter === 'LATE'
                    ? 'bg-amber-500 text-white font-bold shadow-xs'
                    : 'text-amber-700 hover:bg-amber-50'
                }`}
              >
                យឺត ({stats.lateToday})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('ABSENT')}
                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                  statusFilter === 'ABSENT'
                    ? 'bg-rose-600 text-white font-bold shadow-xs'
                    : 'text-rose-700 hover:bg-rose-50'
                }`}
              >
                អវត្តមាន ({stats.absentToday})
              </button>
            </div>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-3.5 px-4">បុគ្គលិក (Employee)</th>
                <th className="py-3.5 px-4 hidden md:table-cell">ផ្នែក/ដេប៉ាតឺម៉ង់</th>
                <th className="py-3.5 px-4 hidden lg:table-cell">តួនាទី</th>
                <th className="py-3.5 px-4">ម៉ោងចូល (Check In)</th>
                <th className="py-3.5 px-4">ម៉ោងចេញ (Check Out)</th>
                <th className="py-3.5 px-4 text-center">ស្ថានភាព (Status)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 text-xs">
                    មិនមានទិន្នន័យត្រូវគ្នានឹងការស្វែងរកទេ
                  </td>
                </tr>
              ) : (
                filteredList.map((item) => (
                  <tr key={item.empId} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Employee Name & ID */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                          alt={item.name}
                          className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-slate-900 text-xs sm:text-sm leading-tight">
                            {item.name}
                          </p>
                          <span className="font-mono text-[11px] text-blue-600 font-semibold">
                            {item.empId}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Department */}
                    <td className="py-3 px-4 hidden md:table-cell text-slate-600 text-xs font-medium">
                      {item.department}
                    </td>

                    {/* Position */}
                    <td className="py-3 px-4 hidden lg:table-cell text-slate-500 text-xs">
                      {item.position}
                    </td>

                    {/* Check In */}
                    <td className="py-3 px-4 font-mono">
                      {item.checkIn ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-xs bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          <Clock className="w-3 h-3" />
                          {item.checkIn}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">-</span>
                      )}
                    </td>

                    {/* Check Out */}
                    <td className="py-3 px-4 font-mono">
                      {item.checkOut ? (
                        <span className="inline-flex items-center gap-1 text-blue-700 font-bold text-xs bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          <Clock className="w-3 h-3" />
                          {item.checkOut}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">
                          {item.checkIn ? 'មិនទាន់ចេញ' : '-'}
                        </span>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4 text-center">
                      {item.status === 'PRESENT' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 uppercase tracking-wide">
                          <CheckCircle2 className="w-3 h-3" />
                          ទាន់ពេល
                        </span>
                      )}
                      {item.status === 'LATE' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 uppercase tracking-wide">
                          <Clock className="w-3 h-3" />
                          មកយឺត
                        </span>
                      )}
                      {item.status === 'ABSENT' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-800 uppercase tracking-wide">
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

      {/* Bottom Section: Absent Notification & Department Attendance Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Left 2 Cols: Absent Employees Card */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200">
                <AlertCircle className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-slate-900 text-sm">
                បញ្ជីបុគ្គលិកអវត្តមានថ្ងៃនេះ ({absentList.length} នាក់)
              </h4>
            </div>
            <span className="text-xs text-slate-500">
              មិនទាន់មានកំណត់ត្រាស្កេន
            </span>
          </div>

          {absentList.length === 0 ? (
            <div className="py-6 text-center text-emerald-600 text-xs font-semibold">
              🎉 អបអរសាទរ! បុគ្គលិកទាំងអស់បានមកបំពេញការងារគ្រប់ចំនួន ១០០% ថ្ងៃនេះ។
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {absentList.map(emp => (
                <div key={emp.empId} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={emp.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80'}
                      alt={emp.name}
                      className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900 line-clamp-1">{emp.name}</p>
                      <p className="text-[10px] text-slate-500">{emp.department}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-rose-700 px-2 py-0.5 rounded bg-rose-100 border border-rose-200">
                    {emp.empId}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Quick Links & Rules */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <h4 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-200 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span>សង្ខេបម៉ោងការងារ & បទបញ្ជា</span>
          </h4>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-slate-500">ម៉ោងចាប់ផ្ដើមការងារ៖</span>
              <span className="font-bold font-mono text-emerald-700">{settings.workStartTime} ព្រឹក</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-slate-500">ម៉ោងបញ្ចប់ការងារ៖</span>
              <span className="font-bold font-mono text-blue-700">{settings.workEndTime} ល្ងាច</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-slate-500">អត្រាវត្តមានសរុប៖</span>
              <span className="font-bold font-mono text-slate-900">{stats.attendanceRate}%</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onNavigateToReports}
            className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 text-blue-600 font-bold rounded-lg text-xs border border-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>មើលរបាយការណ៍ប្រវត្តិវត្តមានលម្អិត</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

    </div>
  );
};
