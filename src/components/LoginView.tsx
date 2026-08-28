import React, { useState } from 'react';
import { 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  ArrowRight, 
  ChevronRight,
  Building2, 
  CheckCircle2, 
  AlertCircle, 
  UserPlus, 
  QrCode, 
  UserCheck, 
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
  onOpenAddToScreen?: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ 
  onLoginSuccess, 
  onEmployeeLogin,
  settings, 
  employees,
  onNavigateToRegister,
  onNavigateToKiosk,
  onOpenAddToScreen,
}) => {
  const [loginMode, setLoginMode] = useState<'employee' | 'admin'>('employee');
  
  // Admin Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Employee Form State
  const [empIdentifier, setEmpIdentifier] = useState('');
  const [empPin, setEmpPin] = useState('');
  const [showEmpPin, setShowEmpPin] = useState(false);

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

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

    const targetId = empIdentifier.trim();
    if (!targetId) {
      setError('សូមបញ្ចូលលេខសម្គាល់បុគ្គលិក (Employee ID) ឬលេខទូរស័ព្ទ!');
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
        // If the employee has a configured PIN code, verify it
        if (found.pinCode && found.pinCode.trim() !== '') {
          if (!empPin.trim()) {
            setError(`គណនីនេះត្រូវបានការពារដោយលេខកូដសម្ងាត់ (PIN)។ សូមបញ្ចូលលេខកូដ PIN 4 ខ្ទង់របស់អ្នក!`);
            setIsLoading(false);
            return;
          }
          if (found.pinCode.trim() !== empPin.trim()) {
            setError(`លេខកូដសម្ងាត់ PIN មិនត្រឹមត្រូវទេ! សូមពិនិត្យមើលម្តងទៀត។`);
            setIsLoading(false);
            return;
          }
        }

        StorageService.loginAsEmployee(found);
        onEmployeeLogin(found);
      } else {
        setError(`រកមិនឃើញបុគ្គលិកដែលមានលេខសម្គាល់ ឬលេខទូរស័ព្ទ "${targetId}" ទេ! សូមពិនិត្យមើលឡើងវិញ ឬចុះឈ្មោះថ្មី។`);
        setIsLoading(false);
      }
    }, 300);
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

        {/* Header Title depending on mode */}
        {loginMode === 'admin' ? (
          <div className="mb-6 p-3 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>ផ្ទាំងចូលសម្រាប់អ្នកគ្រប់គ្រង (Admin Login)</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setLoginMode('employee');
                setError('');
              }}
              className="text-[11px] font-semibold text-slate-300 hover:text-white underline cursor-pointer"
            >
              ← ផ្ទាំងបុគ្គលិក
            </button>
          </div>
        ) : (
          <div className="mb-6 p-3 bg-blue-50/80 border border-blue-200/80 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-950">
              <UserCheck className="w-4 h-4 text-blue-600" />
              <span>ផ្ទាំងស្វ័យសេវាបុគ្គលិក (Employee Portal)</span>
            </div>
            <span className="text-[11px] text-blue-700 font-semibold bg-white px-2 py-0.5 rounded-full border border-blue-200 shadow-2xs">
              សុវត្ថិភាពខ្ពស់
            </span>
          </div>
        )}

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
            
            {/* Direct Employee ID & PIN Login Form */}
            <form onSubmit={handleEmployeeSubmit} className="space-y-4">
              
              {/* Employee ID / Phone Field */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  លេខសម្គាល់បុគ្គលិក ឬលេខទូរស័ព្ទ (Employee ID / Phone):
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <UserCheck className="w-4 h-4 text-blue-600" />
                  </div>
                  <input
                    type="text"
                    value={empIdentifier}
                    onChange={(e) => setEmpIdentifier(e.target.value)}
                    placeholder="ឧ. EMP-001 ឬ 012345678"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                    autoFocus
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  បញ្ចូលលេខកូដសម្គាល់បុគ្គលិក (ឧ. EMP-001) ឬលេខទូរស័ព្ទរបស់អ្នក
                </p>
              </div>

              {/* PIN Code Field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                    <span>លេខកូដសម្ងាត់ PIN (Security PIN Code):</span>
                  </label>
                  <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                    PIN លំនាំដើម: 1234
                  </span>
                </div>
                <div className="relative">
                  <input
                    type={showEmpPin ? 'text' : 'password'}
                    value={empPin}
                    maxLength={6}
                    onChange={(e) => setEmpPin(e.target.value)}
                    placeholder="បញ្ចូល PIN 4 ខ្ទង់ (ឧ. 1234)"
                    className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white font-mono tracking-wider transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEmpPin(!showEmpPin)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showEmpPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                  <span>លេខសម្ងាត់ ៤ខ្ទង់សម្រាប់សុវត្ថិភាព</span>
                  <button
                    type="button"
                    onClick={() => setEmpPin('1234')}
                    className="text-blue-600 hover:text-blue-800 font-semibold underline cursor-pointer"
                  >
                    ដាក់ PIN 1234
                  </button>
                </div>
              </div>

              {/* Demo Quick-Fill Employees */}
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    សាកល្បងចូលរហ័ស (Quick Demo Accounts):
                  </span>
                  <span className="text-[10px] text-emerald-600 font-bold font-mono">
                    PIN: 1234
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {employees.slice(0, 3).map((emp) => (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => {
                        setEmpIdentifier(emp.empId);
                        setEmpPin(emp.pinCode || '1234');
                        setError('');
                      }}
                      className="px-2 py-1 bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg text-[11px] font-bold text-slate-700 hover:text-blue-700 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                    >
                      <span>{emp.empId}</span>
                      <span className="text-[10px] font-normal text-slate-400">({emp.name.split(' ')[0]})</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-md shadow-blue-500/20 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50 text-xs sm:text-sm mt-2"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    កំពុងផ្ទៀងផ្ទាត់...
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
                  <ChevronRight className="w-4 h-4 text-indigo-500" />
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
                    placeholder="បញ្ចូលឈ្មោះគណនី admin..."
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
                    placeholder="បញ្ចូលពាក្យសម្ងាត់..."
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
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
                    <span>ផ្ទៀងផ្ទាត់ & ចូលផ្ទាំង Admin</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setLoginMode('employee');
                  setError('');
                }}
                className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer text-center"
              >
                ← ត្រឡប់ទៅផ្ទាំងបុគ្គលិក (Employee Portal)
              </button>
            </form>

          </div>
        )}

        {/* Kiosk Mode & Admin access & Add to Screen shortcuts */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col items-center gap-2 text-center">
          {onOpenAddToScreen && (
            <button
              type="button"
              onClick={onOpenAddToScreen}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50/80 hover:bg-indigo-100/80 px-3.5 py-1.5 rounded-xl border border-indigo-200/80 inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs active:scale-95"
            >
              <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
              <span>បន្ថែមទៅអេក្រង់ដើមទូរស័ព្ទ (Add to Screen)</span>
            </button>
          )}

          {onNavigateToKiosk && (
            <button
              type="button"
              onClick={onNavigateToKiosk}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>បើកផ្ទាំង QR ស្ថានីយ៍ស្កេនវត្តមានរួម (Kiosk Mode)</span>
            </button>
          )}

          {loginMode === 'employee' && (
            <button
              type="button"
              onClick={() => {
                setLoginMode('admin');
                setError('');
              }}
              className="text-[11px] text-slate-400 hover:text-slate-700 inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>ចូលសម្រាប់អ្នកគ្រប់គ្រង (Admin Login)</span>
            </button>
          )}
        </div>

        {/* Security badge footer */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-center gap-1.5 text-slate-500 text-[11px]">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>ទិន្នន័យមានសុវត្ថិភាពខ្ពស់ និងកត់ត្រាត្រឹមត្រូវតាមស្ដង់ដារ</span>
        </div>

      </div>
    </div>
  );
};
