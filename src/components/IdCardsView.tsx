import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { CreditCard, Printer, Download, Filter, Search, Building2 } from 'lucide-react';
import { Employee, WorkplaceSettings } from '../types';

interface IdCardsViewProps {
  employees: Employee[];
  settings: WorkplaceSettings;
}

export const IdCardsView: React.FC<IdCardsViewProps> = ({ employees, settings }) => {
  const [qrCodeMap, setQrCodeMap] = useState<{ [empId: string]: string }>({});
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Generate QR code for all employees
  useEffect(() => {
    const generateAllQr = async () => {
      const map: { [empId: string]: string } = {};
      for (const emp of employees) {
        try {
          const url = await QRCode.toDataURL(emp.empId, {
            width: 240,
            margin: 1,
            color: {
              dark: '#0f172a',
              light: '#ffffff',
            },
          });
          map[emp.empId] = url;
        } catch (err) {
          console.error('QR Error for', emp.empId, err);
        }
      }
      setQrCodeMap(map);
    };

    generateAllQr();
  }, [employees]);

  const departments = Array.from(new Set(employees.map(e => e.department)));

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = 
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.empId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDept = departmentFilter === 'ALL' || emp.department === departmentFilter;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header */}
      <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-600" />
            <span>កាតសម្គាល់ QR Code & បោះពុម្ព (ID Cards & Badges)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            បោះពុម្ពកាតបុគ្គលិកដែលមានភ្ជាប់ QR Code ផ្ទាល់ខ្លួនសម្រាប់ប្រើប្រាស់ស្កេនវត្តមានប្រចាំថ្ងៃ
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg text-xs sm:text-sm shadow-sm active:scale-95 transition-all cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>បោះពុម្ពកាតទាំងអស់ (Print Badges)</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col sm:flex-row gap-3 items-center justify-between shadow-sm no-print">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ស្វែងរកតាមឈ្មោះ, ID, តួនាទី..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="w-full sm:w-auto py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white"
          >
            <option value="ALL">គ្រប់ផ្នែកទាំងអស់ ({employees.length} នាក់)</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Printable Grid of Employee Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredEmployees.map(emp => (
          <div
            key={emp.empId}
            className="bg-white text-slate-900 rounded-xl shadow-md border-2 border-blue-600/80 overflow-hidden flex flex-col justify-between hover:shadow-lg transition-shadow"
          >
            {/* Card Header Banner */}
            <div className="bg-slate-900 text-white p-4 text-center border-b-2 border-blue-600 relative">
              <div className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold mx-auto flex items-center justify-center mb-1">
                <Building2 className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold text-white line-clamp-1 leading-tight">
                {settings.companyName}
              </h4>
              <p className="text-[9px] text-slate-400 uppercase tracking-wider font-semibold">
                WORKPLACE ATTENDANCE PASS
              </p>
            </div>

            {/* Body */}
            <div className="p-4 text-center space-y-2.5 flex-1 flex flex-col justify-center items-center">
              <img
                src={emp.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                alt={emp.name}
                className="w-16 h-16 rounded-xl object-cover border-2 border-blue-600 shadow-sm"
              />

              <div>
                <h3 className="font-bold text-slate-900 text-sm leading-tight">
                  {emp.name}
                </h3>
                <p className="text-xs font-semibold text-blue-700 mt-0.5">
                  {emp.position}
                </p>
                <p className="text-[10px] text-slate-500">
                  {emp.department}
                </p>
              </div>

              {/* QR Code */}
              <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg shadow-inner mt-1">
                {qrCodeMap[emp.empId] ? (
                  <img
                    src={qrCodeMap[emp.empId]}
                    alt={`QR ${emp.empId}`}
                    className="w-32 h-32 object-contain"
                  />
                ) : (
                  <div className="w-32 h-32 flex items-center justify-center text-[10px] text-slate-400">
                    កំពុងបង្កើត...
                  </div>
                )}
              </div>

              {/* Employee ID */}
              <div className="inline-block px-3 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-mono font-bold text-xs tracking-wider">
                {emp.empId}
              </div>
            </div>

            {/* Card Footer */}
            <div className="bg-slate-50 px-4 py-2 text-center border-t border-slate-200 text-[9px] text-slate-500 font-medium">
              សុពលភាព៖ បុគ្គលិកពេញសិទ្ធិ
            </div>

          </div>
        ))}
      </div>

    </div>
  );
};
