import React, { useState } from 'react';
import { 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  ArrowRight, 
  Building2, 
  CheckCircle2, 
  AlertCircle, 
  UserPlus, 
  QrCode, 
  UserCheck, 
  Search,
  KeyRound,
  Sparkles,
  Smartphone
} from 'lucide-react';
import { AdminUser, WorkplaceSettings, Employee } from '../types';
import { StorageService } from '../utils/storage';

interface LoginViewProps {
  onLoginSuccess: (admin: AdminUser) => void;
  onEmployeeLogin: (employee: Employee) => void;
  settings: WorkplaceSettings;
  employees: Employee[];
  onNavigateToRegister?: () => void;
  onNavigateToKiosk?: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ 
  onLoginSuccess, 
  onEmployeeLogin,
  settings, 
  employees,
  onNavigateToRegister,
  onNavigateToKiosk,
}) => {
  const [loginMode, setLoginMode] = useState<'employee' | 'admin'>('employee');
  
  // Admin Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Employee Form State
  const [empIdentifier, setEmpIdentifier] = useState('');
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [empSearch, setEmpSearch] = useState('');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Filter employees for quick selection
  const filteredEmployees = employees.filter(emp => {
    if (!empSearch.trim()) return true;
    const q = empSearch.toLowerCase();
    return (
      emp.name.toLowerCase().includes(q) ||
      emp.empId.toLowerCase().includes(q) ||
      emp.department.toLowerCase().includes(q) ||
      (emp.phone && emp.phone.includes(q))
    );
  });

  // Handle Admin Login Submit
  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanUser = username.trim();
    const cleanPass = password.trim();

    if (!cleanUser || !cleanPass) {
      setError('សូមបញ្ចូលឈ្មោះគណនី និងពាក្យសម្ងាត់!');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      if (cleanUser.toLowerCase() === 'admin' && cleanPass === '123456') {
        const authenticatedAdmin: AdminUser = {
          username: 'admin',
          name: 'អ្នកគ្រប់គ្រងប្រព័ន្ធ (System Admin)',
          role: 'Administrator',
          isAuthenticated: true,
          lastLogin: new Date().toISOString(),
        };
        StorageService.setAuth(authenticatedAdmin);
        onLoginSuccess(authenticatedAdmin);
      } else {
        setError('ឈ្មោះគណនី ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ! (Default: admin / 123456)');
        setIsLoading(false);
      }
    }, 300);
  };

  // Handle Employee Login Submit
  const handleEmployeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const targetId = selectedEmpId || empIdentifier.trim();
    if (!targetId) {
      setError('សូមជ្រើសរើស ឬបញ្ចូលលេខសម្គាល់បុគ្គលិក (Employee ID)!');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      // Find employee by empId or phone or id
      const found = employees.find(
        emp => 
          emp.empId.toUpperCase() === targetId.toUpperCase() ||
          emp.id === targetId ||
          (emp.phone && emp.phone.replace(/\s+/g, '') === targetId.replace(/\s+/g, ''))
      );

      if (found) {
        StorageService.loginAsEmployee(found);
        onEmployeeLogin(found);
      } else {
        setError(`រកមិនឃើញបុគ្គលិកដែលមានលេខកូដ "${targetId}" ទេ! សូមចុះឈ្មោះប្រសិនបើអ្នកជាបុគ្គលិកថ្មី។`);
        setIsLoading(false);
      }
    }, 300);
  };

  // Quick 1-click select employee
  const handleQuickEmployeeSelect = (emp: Employee) => {
    setIsLoading(true);
    setTimeout(() => {
      StorageService.loginAsEmployee(emp);
      onEmployeeLogin(emp);
    }, 200);
  };

  const handleFillAdminDemo = () => {
    setUsername('admin');
    setPassword('123456');
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden">
      {/* Background Subtle Accent */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10">
        
        {/* Header Branding */}
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg mb-1 shadow-blue-500/20">
            <Building2 className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              ប្រព័ន្ធគ្រប់គ្រងវត្តមានការងារ
            </h1>
            <p className="text-xs text-blue-600 font-semibold mt-0.5">
              Workplace Attendance System
            </p>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            {settings.companyName}
          </p>
        </div>

        {/* Role Toggle Switch: Employee vs Admin */}
        <div className="bg-slate-100 p-1 rounded-2xl flex items-center mb-6">
          <button
            type="button"
            onClick={() => {
              setLoginMode('employee');
              setError('');
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              loginMode === 'employee'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>បុគ្គលិក (Employee)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setLoginMode('admin');
              setError('');
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              loginMode === 'admin'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>អ្នកគ្រប់គ្រង (Admin)</span>
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* EMPLOYEE LOGIN MODE */}
        {/* ---------------------------------------------------- */}
        {loginMode === 'employee' && (
          <div className="space-y-5 animate-fadeIn">
            
            {/* Quick Helper Banner */}
            <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs text-blue-950">
                  ជ្រើសរើសឈ្មោះ ឬបញ្ចូលលេខកូដសម្គាល់ដើម្បីចូល
                </span>
              </div>
            </div>

            {/* Quick Employee Select Chips */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-700">
                  ជ្រើសរើសបុគ្គលិកភ្លាមៗ (Quick Select):
                </label>
                <span className="text-[11px] text-slate-400 font-mono">
                  {employees.length} នាក់
                </span>
              </div>

              {/* Search filter for employee quick select */}
              <div className="relative mb-2">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={empSearch}
                  onChange={(e) => setEmpSearch(e.target.value)}
                  placeholder="ស្វែងរកតាមឈ្មោះ ឬលេខសម្គាល់..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                />
              </div>

              {/* Scrollable employee chip list */}
              <div className="max-h-44 overflow-y-auto space-y-1.5 border border-slate-200 rounded-2xl p-2 bg-slate-50/50">
                {filteredEmployees.length === 0 ? (
                  <div className="text-center py-4 space-y-2">
                    <p className="text-xs text-slate-500">រកមិនឃើញបុគ្គលិក</p>
                    {onNavigateToRegister && (
                      <button
                        type="button"
                        onClick={onNavigateToRegister}
                        className="text-xs text-blue-600 font-bold hover:underline"
                      >
                        + ចុះឈ្មោះថ្មីនៅទីនេះ
                      </button>
                    )}
                  </div>
                ) : (
                  filteredEmployees.map((emp) => (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => handleQuickEmployeeSelect(emp)}
                      className="w-full p-2 rounded-xl bg-white hover:bg-blue-50 border border-slate-200/80 hover:border-blue-300 flex items-center justify-between transition-all cursor-pointer text-left shadow-2xs group"
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <img
                          src={emp.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                          alt={emp.name}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="truncate">
                          <span className="block text-xs font-bold text-slate-900 group-hover:text-blue-700 truncate">
                            {emp.name}
                          </span>
                          <span className="text-[10px] text-slate-500 truncate block">
                            {emp.position}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 shrink-0 ml-2">
                        {emp.empId}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Manual Employee ID Input Fallback */}
            <form onSubmit={handleEmployeeSubmit} className="space-y-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ឬបញ្ចូលលេខសម្គាល់បុគ្គលិក (Employee ID / Phone):
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={empIdentifier}
                    onChange={(e) => {
                      setEmpIdentifier(e.target.value);
                      setSelectedEmpId('');
                    }}
                    placeholder="ឧ. EMP-001 ឬ 012345678"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md shadow-blue-500/20 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50 text-xs sm:text-sm"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    កំពុងចូល...
                  </span>
                ) : (
                  <>
                    <span>ចូលប្រើប្រាស់គណនីបុគ្គលិក</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Employee Register Sign Up Link */}
            {onNavigateToRegister && (
              <div className="pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onNavigateToRegister}
                  className="w-full py-2.5 px-3 rounded-2xl bg-indigo-50/80 hover:bg-indigo-100/80 border border-indigo-200 text-indigo-900 font-bold text-xs flex items-center justify-between transition-all cursor-pointer shadow-2xs"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <UserPlus className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <span className="block text-xs font-bold text-indigo-950">
                        ចុះឈ្មោះបុគ្គលិកថ្មី (Sign Up)
                      </span>
                      <span className="text-[10px] text-indigo-600 font-medium">
                        បង្កើតកាត QR និងគណនីផ្ទាល់ខ្លួនដោយឥតគិតថ្លៃ
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-indigo-500" />
                </button>
              </div>
            )}

          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* ADMIN LOGIN MODE */}
        {/* ---------------------------------------------------- */}
        {loginMode === 'admin' && (
          <div className="space-y-4 animate-fadeIn">
            
            {/* Demo Account Hint */}
            <div className="p-3 bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                <div>
                  <span className="text-slate-600">គណនី Admin: </span>
                  <strong className="text-slate-900 font-mono">admin</strong> / <strong className="text-slate-900 font-mono">123456</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={handleFillAdminDemo}
                className="text-[11px] font-semibold bg-white hover:bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg border border-blue-200 transition-all cursor-pointer whitespace-nowrap shadow-2xs"
              >
                បំពេញស្វ័យប្រវត្តិ
              </button>
            </div>

            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ឈ្មោះគណនី Admin (Username)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="admin"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ពាក្យសម្ងាត់ Admin (Password)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 flex items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white font-bold py-3 rounded-xl shadow-md active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50 text-xs sm:text-sm"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    កំពុងផ្ទៀងផ្ទាត់...
                  </span>
                ) : (
                  <>
                    <span>ចូលផ្ទាំងគ្រប់គ្រង (Admin Dashboard)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

          </div>
        )}

        {/* Kiosk Mode shortcut */}
        {onNavigateToKiosk && (
          <div className="mt-4 pt-3 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={onNavigateToKiosk}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>បើកផ្ទាំង QR ស្ថានីយ៍ស្កេនវត្តមានរួម (Kiosk Mode)</span>
            </button>
          </div>
        )}

        {/* Security badge footer */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-center gap-1.5 text-slate-500 text-[11px]">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>ទិន្នន័យមានសុវត្ថិភាពខ្ពស់ និងកត់ត្រាត្រឹមត្រូវតាមស្ដង់ដារ</span>
        </div>

      </div>
    </div>
  );
};
