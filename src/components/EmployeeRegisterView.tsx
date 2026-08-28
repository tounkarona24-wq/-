import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import { 
  UserPlus, 
  QrCode, 
  Download, 
  Printer, 
  CheckCircle2, 
  Building2, 
  Briefcase, 
  Phone, 
  Mail, 
  Calendar, 
  User, 
  Sparkles, 
  Upload, 
  RefreshCw, 
  ArrowLeft, 
  ShieldCheck, 
  Check, 
  Copy,
  ChevronRight,
  BadgeCheck,
  Smartphone,
  KeyRound,
  Eye,
  EyeOff
} from 'lucide-react';
import { Employee, WorkplaceSettings, Department } from '../types';
import { StorageService } from '../utils/storage';
import { getTodayDateString } from '../utils/khmerDate';

interface EmployeeRegisterViewProps {
  settings: WorkplaceSettings;
  onEmployeeRegistered?: (employee: Employee) => void;
  onNavigateToDashboard?: () => void;
  onNavigateToLogin?: () => void;
  onOpenSelfCheckIn?: (employee: Employee) => void;
  onGoToEmployeePortal?: (employee: Employee) => void;
  isStandalone?: boolean;
}

const DEPARTMENTS: Department[] = [
  'ផ្នែកបច្ចេកវិទ្យា (IT)',
  'ផ្នែកគណនេយ្យ (Accounting)',
  'ផ្នែកលក់ (Sales)',
  'ផ្នែកទីផ្សារ (Marketing)',
  'ផ្នែកធនធានមនុស្ស & រដ្ឋបាល (HR & Admin)',
  'ផ្នែករចនា (Design)',
  'ផ្នែកប្រតិបត្តិការ (Operations)',
];

const PRESET_AVATARS = [
  { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', label: 'ស្រី (Female 1)' },
  { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', label: 'ប្រុស (Male 1)' },
  { url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', label: 'ស្រី (Female 2)' },
  { url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', label: 'ប្រុស (Male 2)' },
  { url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150', label: 'ស្រី (Female 3)' },
  { url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', label: 'ប្រុស (Male 3)' },
];

export const EmployeeRegisterView: React.FC<EmployeeRegisterViewProps> = ({
  settings,
  onEmployeeRegistered,
  onNavigateToDashboard,
  onNavigateToLogin,
  onOpenSelfCheckIn,
  onGoToEmployeePortal,
  isStandalone = false,
}) => {
  const [empId, setEmpId] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [department, setDepartment] = useState<string>(DEPARTMENTS[0]);
  const [customDept, setCustomDept] = useState<string>('');
  const [position, setPosition] = useState<string>('');
  const [gender, setGender] = useState<'ប្រុស' | 'ស្រី' | 'ផ្សេងៗ'>('ប្រុស');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [joinedDate, setJoinedDate] = useState<string>(getTodayDateString());
  const [avatarUrl, setAvatarUrl] = useState<string>(PRESET_AVATARS[0].url);
  const [pinCode, setPinCode] = useState<string>('1234');
  const [showPin, setShowPin] = useState<boolean>(false);
  const [previewQr, setPreviewQr] = useState<string>('');
  
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [registeredEmployee, setRegisteredEmployee] = useState<Employee | null>(null);
  const [isCopiedId, setIsCopiedId] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const badgePrintRef = useRef<HTMLDivElement>(null);

  // Initialize with auto-generated Employee ID
  useEffect(() => {
    const nextId = StorageService.getNextEmployeeId();
    setEmpId(nextId);
  }, []);

  // Update live preview QR Code whenever empId changes
  useEffect(() => {
    const targetCode = empId.trim() ? empId.trim().toUpperCase() : 'EMP-PREVIEW';
    QRCode.toDataURL(targetCode, {
      width: 260,
      margin: 1.5,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => setPreviewQr(url))
      .catch((err) => console.error('QR Gen error:', err));
  }, [empId]);

  // Handle Refresh Next ID
  const handleAutoGenerateId = () => {
    const nextId = StorageService.getNextEmployeeId();
    setEmpId(nextId);
    setErrorMessage(null);
  };

  // Handle Photo File Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        setErrorMessage('ទំហំរូបថតត្រូវតែតូចជាង 3MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAvatarUrl(event.target.result as string);
          setErrorMessage(null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle Registration Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanName = name.trim();
    const cleanId = empId.trim().toUpperCase();
    const cleanPosition = position.trim();
    const finalDepartment = department === 'custom' ? (customDept.trim() || 'ទូទៅ') : department;

    if (!cleanName) {
      setErrorMessage('សូមបញ្ចូលឈ្មោះបុគ្គលិក!');
      return;
    }
    if (!cleanId) {
      setErrorMessage('សូមបញ្ចូលលេខសម្គាល់បុគ្គលិក!');
      return;
    }
    if (!cleanPosition) {
      setErrorMessage('សូមបញ្ចូលមុខតំណែង!');
      return;
    }

    setIsSubmitting(true);

    try {
      const newEmployeeData: Omit<Employee, 'id'> = {
        empId: cleanId,
        name: cleanName,
        department: finalDepartment,
        position: cleanPosition,
        gender,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        joinedDate: joinedDate || getTodayDateString(),
        avatarUrl: avatarUrl || PRESET_AVATARS[0].url,
        pinCode: pinCode.trim() || '1234',
        status: 'ACTIVE',
      };

      const created = StorageService.addEmployee(newEmployeeData);
      setRegisteredEmployee(created);
      
      if (onEmployeeRegistered) {
        onEmployeeRegistered(created);
      }

      // Trigger Confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#2563eb', '#10b981', '#f59e0b', '#06b6d4'],
        });
      } catch {
        // ignore
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'មានបញ្ហាក្នុងការចុះឈ្មោះ');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset for next registration
  const handleResetForm = () => {
    setRegisteredEmployee(null);
    setName('');
    setPosition('');
    setPhone('');
    setEmail('');
    setCustomDept('');
    setPinCode('1234');
    const nextId = StorageService.getNextEmployeeId();
    setEmpId(nextId);
    setErrorMessage(null);
  };

  // Copy ID
  const handleCopyId = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopiedId(true);
    setTimeout(() => setIsCopiedId(false), 2000);
  };

  // Download QR Code image
  const handleDownloadQr = () => {
    if (!previewQr) return;
    const link = document.createElement('a');
    link.href = previewQr;
    link.download = `QR_${registeredEmployee?.empId || empId}_${name || 'Employee'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print Badge
  const handlePrintBadge = () => {
    window.print();
  };

  // ----------------------------------------------------
  // Render: SUCCESS REGISTERED BADGE SCREEN
  // ----------------------------------------------------
  if (registeredEmployee) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-fadeIn">
        
        {/* Success Alert Banner */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm no-print">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-emerald-950">
                ចុះឈ្មោះបុគ្គលិកជោគជ័យ! (Registration Successful)
              </h2>
              <p className="text-xs text-emerald-700 mt-0.5">
                កូដ QR និងប័ណ្ណសម្គាល់ឌីជីថលត្រូវបានបង្កើតរួចរាល់។ បុគ្គលិកអាចចាប់ផ្ដើមស្កេនវត្តមានបានភ្លាមៗ!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetForm}
              className="px-3.5 py-2 bg-white border border-emerald-300 text-emerald-800 rounded-lg text-xs font-semibold hover:bg-emerald-100/60 transition-colors cursor-pointer shadow-xs"
            >
              + ចុះឈ្មោះម្នាក់ទៀត
            </button>
            {onNavigateToDashboard && (
              <button
                type="button"
                onClick={onNavigateToDashboard}
                className="px-3.5 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 transition-colors cursor-pointer shadow-sm flex items-center gap-1.5"
              >
                <span>ផ្ទាំងគ្រប់គ្រង</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Digital ID Card & Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          {/* Official Printable ID Badge */}
          <div className="md:col-span-6 flex justify-center">
            <div 
              ref={badgePrintRef}
              className="w-full max-w-sm bg-white border-2 border-slate-300 rounded-2xl p-6 shadow-xl space-y-5 text-center relative overflow-hidden"
            >
              {/* Top Accent Bar */}
              <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700" />

              {/* Company Header */}
              <div className="pt-2 space-y-1">
                <div className="flex items-center justify-center gap-1.5 text-blue-700 font-bold text-xs">
                  <Building2 className="w-4 h-4" />
                  <span className="truncate max-w-[240px]">{settings.companyName}</span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium">ប័ណ្ណសម្គាល់បុគ្គលិកផ្លូវការ • OFFICIAL EMPLOYEE ID</p>
              </div>

              {/* Avatar & Info */}
              <div className="space-y-3">
                <div className="relative inline-block">
                  <img
                    src={registeredEmployee.avatarUrl || PRESET_AVATARS[0].url}
                    alt={registeredEmployee.name}
                    className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-md mx-auto ring-2 ring-slate-200"
                  />
                  <span className="absolute -bottom-1 -right-1 p-1 bg-emerald-500 text-white rounded-full ring-2 ring-white shadow-xs">
                    <BadgeCheck className="w-4 h-4" />
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900 leading-tight">
                    {registeredEmployee.name}
                  </h3>
                  <p className="text-xs font-semibold text-blue-600 mt-0.5">
                    {registeredEmployee.position}
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {registeredEmployee.department}
                  </p>
                </div>
              </div>

              {/* QR Code Container */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 inline-block shadow-inner">
                {previewQr && (
                  <img
                    src={previewQr}
                    alt={`QR Code for ${registeredEmployee.empId}`}
                    className="w-40 h-40 object-contain mx-auto rounded-lg"
                  />
                )}
                <div className="mt-1 flex items-center justify-center gap-1.5 font-mono font-bold text-xs text-slate-800">
                  <span>{registeredEmployee.empId}</span>
                </div>
              </div>

              {/* PIN Code Badge Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-blue-900 font-bold">
                  <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                  <span>PIN សម្ងាត់ចូលប្រើ៖</span>
                </div>
                <span className="font-mono font-bold text-sm text-blue-700 bg-white px-2 py-0.5 rounded border border-blue-200">
                  {registeredEmployee.pinCode || '1234'}
                </span>
              </div>

              {/* Footer details */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                <span>ចូលធ្វើការ៖ {registeredEmployee.joinedDate}</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                  សកម្ម (ACTIVE)
                </span>
              </div>
            </div>
          </div>

          {/* Quick Action Tools */}
          <div className="md:col-span-6 space-y-4 no-print">
            
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>ជម្រើសទាញយក & ព័ត៌មានចូលប្រើ</span>
              </h3>

              {/* Employee ID & PIN Chips */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] text-slate-500 font-medium">លេខសម្គាល់ (ID)</span>
                    <span className="font-mono font-bold text-sm text-blue-700">{registeredEmployee.empId}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyId(registeredEmployee.empId)}
                    className="p-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    title="ចម្លង ID"
                  >
                    {isCopiedId ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] text-slate-500 font-medium">លេខកូដ PIN</span>
                    <span className="font-mono font-bold text-sm text-emerald-700">{registeredEmployee.pinCode || '1234'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyId(registeredEmployee.pinCode || '1234')}
                    className="p-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    title="ចម្លង PIN"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Action Buttons Grid */}
              <div className="space-y-2.5">
                {onGoToEmployeePortal && (
                  <button
                    type="button"
                    onClick={() => onGoToEmployeePortal(registeredEmployee)}
                    className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-500/25 transition-all cursor-pointer active:scale-[0.99]"
                  >
                    <User className="w-4 h-4" />
                    <span>ចូលប្រើប្រាស់គណនីរបស់ខ្ញុំឥឡូវនេះ (Open My Portal)</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="w-full py-3 px-4 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 border border-blue-200 shadow-2xs transition-all cursor-pointer active:scale-[0.99]"
                >
                  <Download className="w-4 h-4" />
                  <span>ទាញយករូបភាពកូដ QR (Download PNG)</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintBadge}
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>បោះពុម្ពប័ណ្ណសម្គាល់ (Print ID Badge)</span>
                </button>

                {onOpenSelfCheckIn && (
                  <button
                    type="button"
                    onClick={() => onOpenSelfCheckIn(registeredEmployee)}
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer active:scale-[0.99]"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>សាកល្បងកត់ត្រាវត្តមានឥឡូវនេះ (1-Tap Check-In)</span>
                  </button>
                )}
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-xs flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  អ្នកអាចរក្សាទុកកូដ QR នេះលើទូរស័ព្ទដៃ ដើម្បីយកមកស្កេននៅស្ថានីយ៍ការិយាល័យ ឬប្រើក្នុងការកត់ត្រាវត្តមានរាល់ថ្ងៃ។
                </p>
              </div>

            </div>

          </div>

        </div>

      </div>
    );
  }

  // ----------------------------------------------------
  // Render: REGISTRATION FORM SCREEN
  // ----------------------------------------------------
  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 animate-fadeIn">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-200">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              ចុះឈ្មោះបុគ្គលិកថ្មី (Employee Self-Register)
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              បំពេញព័ត៌មានដើម្បីបង្កើតគណនីបុគ្គលិក និងទទួលបានកូដ QR ស្កេនវត្តមានផ្ទាល់ខ្លួន
            </p>
          </div>
        </div>

        {/* Back navigation buttons */}
        <div className="flex items-center gap-2">
          {onNavigateToLogin && (
            <button
              type="button"
              onClick={onNavigateToLogin}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ត្រឡប់ទៅចូលប្រព័ន្ធ</span>
            </button>
          )}

          {onNavigateToDashboard && (
            <button
              type="button"
              onClick={onNavigateToDashboard}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ត្រឡប់ក្រោយ</span>
            </button>
          )}
        </div>
      </div>

      {/* Error alert */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
          <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Grid: Form (Left) & Real-time Live Badge Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Form Container (7 cols) */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
          
          <div className="border-b border-slate-100 pb-3">
            <h2 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              <span>ព័ត៌មានបុគ្គលិក (Employee Information)</span>
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              សូមបញ្ចូលព័ត៌មានឱ្យបានត្រឹមត្រូវដើម្បីបោះពុម្ពប័ណ្ណសម្គាល់
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Full Name */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                ឈ្មោះពេញ (Full Name - Khmer & English) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ឧ. សុខ ចាន់ដារ៉ា (Sok Chandara)"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                required
              />
            </div>

            {/* Employee ID with Auto-Gen button */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  លេខសម្គាល់បុគ្គលិក (Employee ID) <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleAutoGenerateId}
                  className="text-[10px] text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 cursor-pointer"
                  title="បង្កើតលេខកូដបន្ទាប់ដោយស្វ័យប្រវត្តិ"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>ស្វ័យប្រវត្តិ</span>
                </button>
              </div>
              <input
                type="text"
                value={empId}
                onChange={(e) => setEmpId(e.target.value.toUpperCase())}
                placeholder="ឧ. EMP-006"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                required
              />
            </div>

            {/* Gender */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                ភេទ (Gender)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['ប្រុស', 'ស្រី', 'ផ្សេងៗ'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold border text-center transition-all cursor-pointer ${
                      gender === g
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Department */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                ផ្នែក / ដេប៉ាតឺម៉ង់ (Department) <span className="text-rose-500">*</span>
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
                <option value="custom">+ បញ្ចូលផ្នែកផ្សេងទៀត (Custom)...</option>
              </select>

              {department === 'custom' && (
                <input
                  type="text"
                  value={customDept}
                  onChange={(e) => setCustomDept(e.target.value)}
                  placeholder="វាយបញ្ចូលឈ្មោះផ្នែក..."
                  className="w-full mt-2 px-3.5 py-2 bg-white border border-blue-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  autoFocus
                />
              )}
            </div>

            {/* Position */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                មុខតំណែង (Position / Job Title) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="ឧ. Software Engineer, Sales Manager, Accountant..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                required
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                លេខទូរស័ព្ទ (Phone Number)
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="012 345 678"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                អ៊ីមែល (Email Address)
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="employee@company.kh"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Join Date */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                កាលបរិច្ឆេទចូលបម្រើការងារ (Join Date)
              </label>
              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  value={joinedDate}
                  onChange={(e) => setJoinedDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Security PIN Code Field */}
            <div className="sm:col-span-2 p-4 bg-blue-50/60 border border-blue-200 rounded-2xl space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-blue-600" />
                  <span>លេខកូដសម្ងាត់ PIN (Security PIN Code) <span className="text-rose-500">*</span></span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPinCode('1234')}
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 bg-white px-2.5 py-1 rounded-lg border border-blue-200 cursor-pointer shadow-2xs"
                  >
                    ដាក់ PIN 1234
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const randomPin = Math.floor(1000 + Math.random() * 9000).toString();
                      setPinCode(randomPin);
                    }}
                    className="text-[11px] font-semibold text-slate-700 hover:text-slate-900 bg-white px-2.5 py-1 rounded-lg border border-slate-200 cursor-pointer shadow-2xs flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3 text-slate-500" />
                    <span>PIN ចៃដន្យ</span>
                  </button>
                </div>
              </div>

              <div className="relative">
                <input
                  type={showPin ? 'text' : 'password'}
                  value={pinCode}
                  maxLength={6}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="1234"
                  className="w-full pl-4 pr-12 py-2.5 bg-white border border-blue-300 rounded-xl text-sm font-mono font-bold text-blue-950 tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPin(!showPin)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 leading-normal">
                លេខកូដសម្ងាត់ PIN ៤ខ្ទង់នេះ ប្រើសម្រាប់ចូលប្រើប្រាស់គណនីស្វ័យសេវាបុគ្គលិក (Employee Portal) និងកែប្រែព័ត៌មានផ្ទាល់ខ្លួន។ (Default: 1234)
              </p>
            </div>

            {/* Avatar Selection & Upload */}
            <div className="sm:col-span-2 space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700">
                  រូបថតផ្ទាល់ខ្លួន (Profile Avatar / Photo)
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[11px] text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>ផ្ទុកឡើងរូបថតផ្ទាល់ខ្លួន</span>
                </button>
              </div>

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              {/* Presets row */}
              <div className="grid grid-cols-6 gap-2">
                {PRESET_AVATARS.map((av, idx) => {
                  const isSelected = avatarUrl === av.url;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setAvatarUrl(av.url)}
                      className={`relative rounded-xl overflow-hidden border-2 transition-all cursor-pointer p-0.5 ${
                        isSelected 
                          ? 'border-blue-600 ring-2 ring-blue-400 shadow-sm' 
                          : 'border-slate-200 hover:border-slate-400 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={av.url}
                        alt={av.label}
                        className="w-full h-12 rounded-lg object-cover"
                      />
                      {isSelected && (
                        <div className="absolute inset-0 bg-blue-600/30 flex items-center justify-center">
                          <Check className="w-4 h-4 text-white drop-shadow-md" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  កំពុងចុះឈ្មោះ...
                </span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>ចុះឈ្មោះ & បង្កើតប័ណ្ណ QR ភ្លាមៗ (Register Now)</span>
                </>
              )}
            </button>
          </div>

        </form>

        {/* Live Preview Card (Right - 5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          <div className="bg-slate-900 text-white p-4 rounded-2xl space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-blue-400 font-bold">
              <QrCode className="w-4 h-4" />
              <span>មើលគំរូប័ណ្ណផ្ទាល់ (Live Card Preview)</span>
            </div>
            <p className="text-[11px] text-slate-400">
              ប័ណ្ណនឹងត្រូវបង្កើត និងកូដ QR អាចស្កេនបានភ្លាមៗក្រោយចុះឈ្មោះ
            </p>
          </div>

          {/* Real-time Badge Preview Box */}
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 text-center relative overflow-hidden">
            {/* Accent banner */}
            <div className="absolute top-0 left-0 right-0 h-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700" />

            <div className="pt-1">
              <div className="flex items-center justify-center gap-1.5 text-blue-700 font-bold text-xs">
                <Building2 className="w-3.5 h-3.5" />
                <span className="truncate max-w-[200px]">{settings.companyName}</span>
              </div>
              <p className="text-[9px] text-slate-400 font-semibold tracking-wider uppercase">
                Employee Attendance Pass
              </p>
            </div>

            {/* Photo & Identity */}
            <div className="space-y-2">
              <img
                src={avatarUrl || PRESET_AVATARS[0].url}
                alt="Preview Avatar"
                className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-md mx-auto ring-2 ring-slate-100"
              />

              <div>
                <h3 className="font-bold text-base text-slate-900">
                  {name || 'ឈ្មោះបុគ្គលិក (Employee Name)'}
                </h3>
                <p className="text-xs font-semibold text-blue-600">
                  {position || 'មុខតំណែង (Position)'}
                </p>
                <p className="text-[11px] text-slate-500">
                  {department === 'custom' ? (customDept || 'ផ្នែក (Department)') : department}
                </p>
              </div>
            </div>

            {/* Generated QR Code Preview */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 inline-block">
              {previewQr ? (
                <img
                  src={previewQr}
                  alt="Live QR Preview"
                  className="w-32 h-32 object-contain mx-auto rounded-md"
                />
              ) : (
                <div className="w-32 h-32 flex items-center justify-center text-slate-300">
                  <QrCode className="w-10 h-10" />
                </div>
              )}
              <div className="mt-1 font-mono font-bold text-xs text-slate-800">
                {empId || 'EMP-???'}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-medium">
              <span>ស្ថានភាព៖ សកម្ម</span>
              <span>ម៉ោងចូល៖ មុន {settings.workStartTime}</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
