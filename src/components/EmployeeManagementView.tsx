import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { 
  UserPlus, 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  QrCode, 
  Download, 
  Printer, 
  Check, 
  X, 
  AlertCircle,
  Building,
  Briefcase,
  Phone,
  Mail,
  User,
  Shield,
  Eye,
  EyeOff,
  KeyRound,
  Key,
  RefreshCw,
  Copy,
  CheckCircle2,
  Lock,
  ShieldCheck
} from 'lucide-react';
import { Employee, Department, WorkplaceSettings, LeaveRequest } from '../types';
import { StorageService } from '../utils/storage';

interface EmployeeManagementViewProps {
  employees: Employee[];
  settings: WorkplaceSettings;
  onRefresh: () => void;
  onOpenPortalAsEmployee?: (emp: Employee) => void;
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

export const EmployeeManagementView: React.FC<EmployeeManagementViewProps> = ({
  employees,
  settings,
  onRefresh,
  onOpenPortalAsEmployee,
}) => {
  const [subTab, setSubTab] = useState<'employees' | 'leaves'>('employees');
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [leaveStatusFilter, setLeaveStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  
  // Leave Requests state
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(() => StorageService.getLeaveRequests());
  const [reviewingLeave, setReviewingLeave] = useState<LeaveRequest | null>(null);
  const [reviewComment, setReviewComment] = useState('');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);
  const [selectedQrEmployee, setSelectedQrEmployee] = useState<Employee | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  // PIN Management state
  const [resetPinModalEmp, setResetPinModalEmp] = useState<Employee | null>(null);
  const [newResetPinValue, setNewResetPinValue] = useState<string>('1234');
  const [isBulkResetModalOpen, setIsBulkResetModalOpen] = useState(false);
  const [revealedPins, setRevealedPins] = useState<Record<string, boolean>>({});
  const [copiedPinId, setCopiedPinId] = useState<string | null>(null);
  const [pinSuccessToast, setPinSuccessToast] = useState<string | null>(null);

  // Refresh leaves when view updates
  useEffect(() => {
    setLeaveRequests(StorageService.getLeaveRequests());
  }, [employees]);

  const handleReviewLeaveSubmit = (status: 'APPROVED' | 'REJECTED') => {
    if (!reviewingLeave) return;
    const currentAdmin = StorageService.getCurrentAdminUser();
    StorageService.updateLeaveRequestStatus(
      reviewingLeave.id,
      status,
      currentAdmin?.name || 'រដ្ឋបាល (Admin)',
      reviewComment.trim() || undefined
    );
    setReviewingLeave(null);
    setReviewComment('');
    setLeaveRequests(StorageService.getLeaveRequests());
  };

  // Form inputs for Add/Edit
  const [formEmpId, setFormEmpId] = useState('');
  const [formName, setFormName] = useState('');
  const [formDepartment, setFormDepartment] = useState<Department | string>(DEPARTMENTS[0]);
  const [formPosition, setFormPosition] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formGender, setFormGender] = useState<'ប្រុស' | 'ស្រី' | 'ផ្សេងៗ'>('ប្រុស');
  const [formPinCode, setFormPinCode] = useState('1234');
  const [showFormPin, setShowFormPin] = useState(false);
  const [formError, setFormError] = useState('');

  // Generate QR Code data URL when QR modal opens
  useEffect(() => {
    if (selectedQrEmployee) {
      // Use standard JSON or EmpId payload
      const payload = JSON.stringify({
        empId: selectedQrEmployee.empId,
        name: selectedQrEmployee.name,
        company: settings.companyName,
      });

      QRCode.toDataURL(selectedQrEmployee.empId, {
        width: 320,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      })
        .then(url => setQrDataUrl(url))
        .catch(err => console.error('QR Gen error', err));
    }
  }, [selectedQrEmployee, settings.companyName]);

  // Open Add Modal
  const handleOpenAdd = () => {
    const nextNum = employees.length + 1;
    const recommendedId = `EMP-${String(nextNum).padStart(3, '0')}`;
    
    setFormEmpId(recommendedId);
    setFormName('');
    setFormDepartment(DEPARTMENTS[0]);
    setFormPosition('');
    setFormPhone('');
    setFormEmail('');
    setFormGender('ប្រុស');
    setFormPinCode('1234');
    setShowFormPin(false);
    setFormError('');
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setFormEmpId(emp.empId);
    setFormName(emp.name);
    setFormDepartment(emp.department);
    setFormPosition(emp.position);
    setFormPhone(emp.phone || '');
    setFormEmail(emp.email || '');
    setFormGender(emp.gender || 'ប្រុស');
    setFormPinCode(emp.pinCode || '1234');
    setShowFormPin(false);
    setFormError('');
  };

  // Save Add
  const handleSaveAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formEmpId.trim() || !formName.trim() || !formPosition.trim()) {
      setFormError('សូមបំពេញព័ត៌មានចាំបាច់៖ លេខសម្គាល់, ឈ្មោះ និងតួនាទី!');
      return;
    }

    try {
      StorageService.addEmployee({
        empId: formEmpId.trim(),
        name: formName.trim(),
        department: formDepartment,
        position: formPosition.trim(),
        phone: formPhone.trim(),
        email: formEmail.trim(),
        gender: formGender,
        pinCode: formPinCode.trim() || '1234',
        joinedDate: new Date().toISOString().split('T')[0],
        status: 'ACTIVE',
        avatarUrl: `https://images.unsplash.com/photo-${formGender === 'ស្រី' ? '1544005313-94ddf0286df2' : '1507003211169-0a1dd7228f2d'}?w=150&auto=format&fit=crop&q=80`,
      });

      setIsAddModalOpen(false);
      showToast('បានបន្ថែមបុគ្គលិកថ្មីជោគជ័យ!');
      onRefresh();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'មានបញ្ហាក្នុងការរក្សាទុក');
    }
  };

  // Save Edit
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee) return;
    setFormError('');

    if (!formEmpId.trim() || !formName.trim() || !formPosition.trim()) {
      setFormError('សូមបំពេញព័ត៌មានចាំបាច់៖ លេខសម្គាល់, ឈ្មោះ និងតួនាទី!');
      return;
    }

    try {
      StorageService.updateEmployee(editingEmployee.id, {
        empId: formEmpId.trim(),
        name: formName.trim(),
        department: formDepartment,
        position: formPosition.trim(),
        phone: formPhone.trim(),
        email: formEmail.trim(),
        gender: formGender,
        pinCode: formPinCode.trim() || '1234',
      });

      setEditingEmployee(null);
      showToast('បានកែប្រែព័ត៌មានបុគ្គលិកជោគជ័យ!');
      onRefresh();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'មានបញ្ហាក្នុងការកែប្រែ');
    }
  };

  // Toast notification
  const showToast = (msg: string) => {
    setPinSuccessToast(msg);
    setTimeout(() => {
      setPinSuccessToast(null);
    }, 3000);
  };

  // Copy PIN
  const handleCopyPin = (pin: string, id: string) => {
    navigator.clipboard.writeText(pin);
    setCopiedPinId(id);
    setTimeout(() => setCopiedPinId(null), 2000);
  };

  // Toggle reveal PIN
  const handleToggleReveal = (empId: string) => {
    setRevealedPins(prev => ({
      ...prev,
      [empId]: !prev[empId]
    }));
  };

  // Handle single employee PIN reset
  const handleSaveResetPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPinModalEmp) return;
    const cleanPin = newResetPinValue.trim() || '1234';
    StorageService.resetEmployeePin(resetPinModalEmp.id, cleanPin);
    setResetPinModalEmp(null);
    showToast(`បានកំណត់លេខកូដ PIN សម្រាប់ ${resetPinModalEmp.name} ជា "${cleanPin}" រួចរាល់!`);
    onRefresh();
  };

  // Handle bulk reset all PINs
  const handleConfirmBulkReset = () => {
    StorageService.resetAllEmployeePins('1234');
    setIsBulkResetModalOpen(false);
    showToast('បានកំណត់លេខកូដ PIN របស់បុគ្គលិកទាំងអស់ជា "1234" រួចរាល់!');
    onRefresh();
  };

  // Delete
  const handleConfirmDelete = () => {
    if (deletingEmployee) {
      StorageService.deleteEmployee(deletingEmployee.id);
      setDeletingEmployee(null);
      onRefresh();
    }
  };

  // Filtered employee list
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = 
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.empId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (emp.phone && emp.phone.includes(searchTerm));

    const matchesDept = departmentFilter === 'ALL' || emp.department === departmentFilter;
    return matchesSearch && matchesDept;
  });

  const pendingLeavesCount = leaveRequests.filter(l => l.status === 'PENDING').length;

  const filteredLeaveRequests = leaveRequests.filter(req => {
    if (leaveStatusFilter === 'ALL') return true;
    return req.status === leaveStatusFilter;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Success Toast */}
      {pinSuccessToast && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs font-bold animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-emerald-200" />
          <span>{pinSuccessToast}</span>
        </div>
      )}

      {/* Top Title & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            <span>គ្រប់គ្រងបុគ្គលិក & សុវត្ថិភាព PIN</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            គ្រប់គ្រងបញ្ជីបុគ្គលិក កូដ PIN ចូលប្រើប្រព័ន្ធ និងអនុម័តពាក្យសុំច្បាប់
          </p>
        </div>

        {subTab === 'employees' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsBulkResetModalOpen(true)}
              className="flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3 py-2.5 rounded-xl text-xs border border-slate-200 transition-colors cursor-pointer shadow-2xs"
              title="កំណត់លេខកូដ PIN របស់បុគ្គលិកទាំងអស់ជា 1234"
            >
              <KeyRound className="w-4 h-4 text-blue-600" />
              <span className="hidden sm:inline">កំណត់ PIN ទាំងអស់ (1234)</span>
              <span className="sm:hidden">Reset PINs</span>
            </button>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-md shadow-blue-500/20 active:scale-95 transition-all cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>បន្ថែមបុគ្គលិកថ្មី</span>
            </button>
          </div>
        )}
      </div>

      {/* PIN Security Quick Info Banner */}
      {subTab === 'employees' && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-blue-600 text-white shrink-0 mt-0.5 shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-blue-950">ប្រព័ន្ធលេខសម្ងាត់ PIN បុគ្គលិក (Employee PIN Security)</span>
                <span className="text-[10px] font-mono font-bold bg-white text-blue-700 px-2 py-0.5 rounded-full border border-blue-200">
                  Default: 1234
                </span>
              </div>
              <p className="text-[11px] text-blue-800 mt-0.5 leading-relaxed">
                បុគ្គលិកគ្រប់រូបអាចប្រើលេខកូដសម្ងាត់ <strong>PIN 4 ខ្ទង់</strong> ដើម្បីចូលប្រើគណនីស្វ័យសេវា (Employee Portal)។ អ្នកគ្រប់គ្រងអាចមើល និង Reset PIN បានគ្រប់ពេល។
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-semibold text-blue-900">
              សរុប៖ <strong className="text-blue-700 font-mono text-sm">{employees.length}</strong> នាក់
            </span>
          </div>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          type="button"
          onClick={() => setSubTab('employees')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            subTab === 'employees'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <User className="w-4 h-4" />
          <span>បញ្ជីបុគ្គលិក ({employees.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('leaves')}
          className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
            subTab === 'leaves'
              ? 'border-blue-600 text-blue-700'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>សំណើសុំច្បាប់ ({leaveRequests.length})</span>
          {pendingLeavesCount > 0 && (
            <span className="ml-1.5 px-2 py-0.5 text-[10px] font-bold bg-amber-500 text-white rounded-full">
              {pendingLeavesCount} ថ្មី
            </span>
          )}
        </button>
      </div>

      {subTab === 'employees' ? (
        <>
          {/* Filter and Search Bar */}
          <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row gap-3 items-center justify-between shadow-sm">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ស្វែងរកតាមឈ្មោះ, លេខសម្គាល់, តួនាទី, PIN..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full md:w-auto py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white"
              >
                <option value="ALL">គ្រប់ផ្នែកទាំងអស់ (All Departments)</option>
                {DEPARTMENTS.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Employees Table */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-semibold text-[11px] uppercase tracking-wider">
                    <th className="py-3.5 px-4">លេខសម្គាល់ (ID)</th>
                    <th className="py-3.5 px-4">គោត្តនាម-នាម</th>
                    <th className="py-3.5 px-4">លេខសម្ងាត់ PIN</th>
                    <th className="py-3.5 px-4">ផ្នែក/ដេប៉ាតឺម៉ង់</th>
                    <th className="py-3.5 px-4">តួនាទី</th>
                    <th className="py-3.5 px-4 hidden md:table-cell">ទំនាក់ទំនង</th>
                    <th className="py-3.5 px-4 text-center">QR Code</th>
                    <th className="py-3.5 px-4 text-right">សកម្មភាព</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEmployees.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400 text-xs">
                        រកមិនឃើញបុគ្គលិកត្រូវគ្នានឹងការស្វែងរកទេ
                      </td>
                    </tr>
                  ) : (
                    filteredEmployees.map((emp) => {
                      const pin = emp.pinCode || '1234';
                      const isRevealed = !!revealedPins[emp.id];
                      const isCopied = copiedPinId === emp.id;

                      return (
                        <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                          
                          {/* ID */}
                          <td className="py-3 px-4 font-mono">
                            <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold shadow-2xs">
                              {emp.empId}
                            </span>
                          </td>

                          {/* Name & Avatar */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={emp.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                                alt={emp.name}
                                className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                              />
                              <div>
                                <p className="font-bold text-slate-900 text-xs sm:text-sm leading-tight">
                                  {emp.name}
                                </p>
                                <span className="text-[11px] text-slate-500">
                                  ភេទ៖ {emp.gender || 'ប្រុស'}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Security PIN Code Column */}
                          <td className="py-3 px-4">
                            <div className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-2.5 py-1 transition-colors">
                              <KeyRound className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                              <span className="font-mono font-bold text-xs text-slate-800 tracking-wider">
                                {isRevealed ? pin : '••••'}
                              </span>
                              
                              <button
                                type="button"
                                onClick={() => handleToggleReveal(emp.id)}
                                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer rounded"
                                title={isRevealed ? 'លាក់ PIN' : 'បង្ហាញ PIN'}
                              >
                                {isRevealed ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleCopyPin(pin, emp.id)}
                                className="p-1 text-slate-400 hover:text-blue-600 cursor-pointer rounded"
                                title="ចម្លង PIN"
                              >
                                {isCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setResetPinModalEmp(emp);
                                  setNewResetPinValue(emp.pinCode || '1234');
                                }}
                                className="ml-1 text-[10px] font-bold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                                title="កំណត់ PIN ឡើងវិញ"
                              >
                                កែ PIN
                              </button>
                            </div>
                          </td>

                          {/* Department */}
                          <td className="py-3 px-4 text-slate-700 text-xs font-medium">
                            {emp.department}
                          </td>

                          {/* Position */}
                          <td className="py-3 px-4 text-slate-500 text-xs">
                            {emp.position}
                          </td>

                          {/* Contact Phone/Email */}
                          <td className="py-3 px-4 hidden md:table-cell text-slate-500 text-xs">
                            <div className="space-y-0.5">
                              {emp.phone && <p className="text-slate-700 font-mono text-[11px]">{emp.phone}</p>}
                              {emp.email && <p className="text-slate-400 text-[11px] truncate max-w-[150px]">{emp.email}</p>}
                            </div>
                          </td>

                          {/* QR Code Action */}
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => setSelectedQrEmployee(emp)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold transition-all cursor-pointer"
                              title="មើល & ទាញយក QR Code"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span>មើល QR</span>
                            </button>
                          </td>

                          {/* Actions: Portal, Edit & Delete */}
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {onOpenPortalAsEmployee && (
                                <button
                                  type="button"
                                  onClick={() => onOpenPortalAsEmployee(emp)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-bold transition-colors cursor-pointer"
                                  title="បើកមើលផ្ទាំងបុគ្គលិកនេះ (Employee Portal)"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Portal</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(emp)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
                                title="កែប្រែ (Edit)"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingEmployee(emp)}
                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition-colors cursor-pointer"
                                title="លុប (Delete)"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>

                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* Leave Requests Section */
        <div className="space-y-4">
          {/* Status Filter */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">តម្រងស្ថានភាព៖</span>
              <div className="flex gap-1.5">
                {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setLeaveStatusFilter(st)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      leaveStatusFilter === st
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st === 'ALL' ? 'ទាំងអស់ (All)' : st === 'PENDING' ? 'រង់ចាំ (Pending)' : st === 'APPROVED' ? 'បានអនុម័ត' : 'បដិសេធ'}
                  </button>
                ))}
              </div>
            </div>
            <span className="text-xs text-slate-500 font-semibold">
              បង្ហាញ {filteredLeaveRequests.length} ក្នុងចំណោម {leaveRequests.length} សំណើ
            </span>
          </div>

          {/* Leave Requests List */}
          {filteredLeaveRequests.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
              <p className="text-sm font-semibold text-slate-600">គ្មានសំណើសុំច្បាប់ក្នុងប្រភេទទិន្នន័យនេះទេ</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredLeaveRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:border-blue-300 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{req.employeeName}</h3>
                        <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                          {req.empId}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{req.department}</p>
                    </div>

                    {/* Status badge */}
                    {req.status === 'APPROVED' ? (
                      <span className="px-2.5 py-1 text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
                        បានអនុម័ត
                      </span>
                    ) : req.status === 'REJECTED' ? (
                      <span className="px-2.5 py-1 text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 rounded-full">
                        បដិសេធ
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 rounded-full">
                        រង់ចាំការពិនិត្យ
                      </span>
                    )}
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 text-xs text-slate-700">
                    <div className="flex justify-between">
                      <span className="text-slate-500">ប្រភេទច្បាប់៖</span>
                      <strong className="text-slate-900">{req.leaveType}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">កាលបរិច្ឆេទ៖</span>
                      <span className="font-semibold">{req.startDate} ដល់ {req.endDate}</span>
                    </div>
                    <div className="pt-1 border-t border-slate-200">
                      <span className="text-slate-500 block mb-0.5">មូលហេតុ៖</span>
                      <p className="text-slate-800 italic">{req.reason}</p>
                    </div>
                  </div>

                  {req.reviewComment && (
                    <div className="p-2.5 bg-blue-50/60 rounded-xl border border-blue-100 text-[11px] text-slate-700">
                      <strong className="text-blue-900">មតិរបស់ Admin៖</strong> {req.reviewComment}
                    </div>
                  )}

                  {req.status === 'PENDING' && (
                    <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setReviewingLeave(req);
                          setReviewComment('');
                        }}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-xs"
                      >
                        ពិនិត្យ & សម្រេចចិត្ត (Review)
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Review Leave Modal */}
      {reviewingLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                ពិនិត្យពាក្យសុំច្បាប់៖ {reviewingLeave.employeeName}
              </h3>
              <button
                type="button"
                onClick={() => setReviewingLeave(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 text-xs text-slate-700">
              <p><strong>ប្រភេទច្បាប់៖</strong> {reviewingLeave.leaveType}</p>
              <p><strong>កាលបរិច្ឆេទ៖</strong> {reviewingLeave.startDate} ដល់ {reviewingLeave.endDate}</p>
              <p><strong>មូលហេតុ៖</strong> {reviewingLeave.reason}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                មតិឆ្លើយតប ឬកំណត់សម្គាល់បន្ថែម (ស្រេចចិត្ត)៖
              </label>
              <textarea
                rows={2}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="ឧ. បានអនុម័ត ជូនពរឆាប់ជាសះស្បើយ..."
                className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => handleReviewLeaveSubmit('REJECTED')}
                className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                បដិសេធ (Reject)
              </button>
              <button
                type="button"
                onClick={() => handleReviewLeaveSubmit('APPROVED')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer shadow-sm shadow-emerald-600/20"
              >
                អនុម័ត (Approve)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT EMPLOYEE */}
      {(isAddModalOpen || editingEmployee) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xl">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                {isAddModalOpen ? (
                  <>
                    <UserPlus className="w-5 h-5 text-blue-600" />
                    <span>បន្ថែមបុគ្គលិកថ្មី (Add Employee)</span>
                  </>
                ) : (
                  <>
                    <Edit3 className="w-5 h-5 text-blue-600" />
                    <span>កែប្រែព័ត៌មានបុគ្គលិក (Edit Employee)</span>
                  </>
                )}
              </h3>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setEditingEmployee(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={isAddModalOpen ? handleSaveAdd : handleSaveEdit} className="p-6 space-y-4">
              
              {formError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                
                {/* Employee ID */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    លេខសម្គាល់បុគ្គលិក (Employee ID) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formEmpId}
                    onChange={(e) => setFormEmpId(e.target.value.toUpperCase())}
                    placeholder="EMP-001"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                    required
                  />
                </div>

                {/* Gender */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ភេទ (Gender)
                  </label>
                  <select
                    value={formGender}
                    onChange={(e) => setFormGender(e.target.value as 'ប្រុស' | 'ស្រី' | 'ផ្សេងៗ')}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white"
                  >
                    <option value="ប្រុស">ប្រុស (Male)</option>
                    <option value="ស្រី">ស្រី (Female)</option>
                    <option value="ផ្សេងៗ">ផ្សេងៗ (Other)</option>
                  </select>
                </div>

                {/* Full Name */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    គោត្តនាម-នាម (Full Name) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="ឧទាហរណ៍៖ សុខ ចាន់ដារ៉ា"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                    required
                  />
                </div>

                {/* Department */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ផ្នែក/ដេប៉ាតឺម៉ង់ (Department) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={formDepartment}
                    onChange={(e) => setFormDepartment(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:border-blue-500 focus:bg-white"
                  >
                    {DEPARTMENTS.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                {/* Position */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    តួនាទី/មុខតំណែង (Position) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formPosition}
                    onChange={(e) => setFormPosition(e.target.value)}
                    placeholder="ឧទាហរណ៍៖ ប្រធានផ្នែកអភិវឌ្ឍន៍"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                    required
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    លេខទូរស័ព្ទ (Phone Number)
                  </label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="012 345 678"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white font-mono"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    អ៊ីមែល (Email)
                  </label>
                  <input
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="name@company.kh"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white font-mono"
                  />
                </div>

                {/* PIN Code Field */}
                <div className="sm:col-span-2 bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                      <span>លេខកូដសម្ងាត់ PIN (4 ខ្ទង់)</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setFormPinCode('1234')}
                        className="text-[10px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 cursor-pointer"
                      >
                        ដាក់ 1234
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const rand = Math.floor(1000 + Math.random() * 9000).toString();
                          setFormPinCode(rand);
                        }}
                        className="text-[10px] font-bold text-slate-600 hover:text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200 cursor-pointer flex items-center gap-1"
                      >
                        <RefreshCw className="w-2.5 h-2.5" />
                        <span>ចៃដន្យ</span>
                      </button>
                    </div>
                  </div>

                  <div className="relative">
                    <input
                      type={showFormPin ? 'text' : 'password'}
                      value={formPinCode}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                        setFormPinCode(val);
                      }}
                      placeholder="1234"
                      maxLength={6}
                      className="w-full pl-3.5 pr-10 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold tracking-widest text-slate-900 focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowFormPin(!showFormPin)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showFormPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    លេខ PIN នេះត្រូវផ្ដល់ជូនបុគ្គលិកដើម្បីប្រើចូលក្នុងកម្មវិធី (Default: 1234)
                  </p>
                </div>

              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditingEmployee(null);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
                >
                  បោះបង់ (Cancel)
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm"
                >
                  {isAddModalOpen ? 'រក្សាទុកបុគ្គលិកថ្មី' : 'រក្សាទុកការកែប្រែ'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL: RESET SINGLE EMPLOYEE PIN */}
      {resetPinModalEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    កំណត់កូដ PIN ឡើងវិញ
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {resetPinModalEmp.name} ({resetPinModalEmp.empId})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResetPinModalEmp(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveResetPin} className="space-y-4 pt-1">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    កូដ PIN ថ្មី (New PIN)
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setNewResetPinValue('1234')}
                      className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 hover:bg-blue-100 cursor-pointer"
                    >
                      ដាក់ 1234
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const rand = Math.floor(1000 + Math.random() * 9000).toString();
                        setNewResetPinValue(rand);
                      }}
                      className="text-[10px] font-bold text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 hover:bg-slate-100 cursor-pointer"
                    >
                      ចៃដន្យ
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={newResetPinValue}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setNewResetPinValue(val);
                  }}
                  placeholder="1234"
                  maxLength={6}
                  required
                  className="w-full text-center text-xl font-mono font-bold tracking-widest px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                />
                <p className="text-[10px] text-slate-500 mt-1.5 text-center">
                  PIN លំនាំដើមរបស់ប្រព័ន្ធគឺ <strong>1234</strong>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetPinModalEmp(null)}
                  className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  className="py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/20"
                >
                  រក្សាទុក PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: BULK RESET ALL EMPLOYEES PIN TO 1234 */}
      {isBulkResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 mx-auto flex items-center justify-center shadow-xs">
              <KeyRound className="w-7 h-7" />
            </div>
            
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                កំណត់ PIN បុគ្គលិកទាំងអស់ឡើងវិញ?
              </h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                សកម្មភាពនេះនឹងកំណត់លេខកូដសម្ងាត់ <strong>PIN របស់បុគ្គលិកទាំងអស់ ({employees.length} នាក់) ទៅជា «1234»</strong> វិញ។
              </p>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-left text-[11px] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>បុគ្គលិកទាំងអស់អាចប្រើប្រាស់ PIN <strong>1234</strong> ដើម្បីចូលប្រើប្រាស់បានភ្លាមៗ។</span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsBulkResetModalOpen(false)}
                className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs"
              >
                ទេ, បោះបង់
              </button>
              <button
                type="button"
                onClick={handleConfirmBulkReset}
                className="py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/20"
              >
                បាទ/ចាស, កំណត់ទាំងអស់
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DELETE CONFIRMATION */}
      {deletingEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-xl p-6 shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 mx-auto flex items-center justify-center">
              <Trash2 className="w-7 h-7" />
            </div>
            
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                តើអ្នកពិតជាចង់លុបបុគ្គលិកនេះមែនទេ?
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                «{deletingEmployee.name}» (ID: {deletingEmployee.empId}) នឹងត្រូវបានលុបចេញពីប្រព័ន្ធ។
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingEmployee(null)}
                className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs"
              >
                ទេ, បោះបង់
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-xs shadow-sm"
              >
                បាទ/ចាស, លុប
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: VIEW & PRINT EMPLOYEE QR CODE ID BADGE */}
      {selectedQrEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xl">
            
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <QrCode className="w-4 h-4 text-blue-600" />
                <span>កាតសម្គាល់ QR Code បុគ្គលិក</span>
              </h3>
              <button
                onClick={() => setSelectedQrEmployee(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 text-center space-y-4">
              
              {/* Printable ID Card Component */}
              <div 
                id="printable-single-badge"
                className="bg-white text-slate-900 p-6 rounded-xl shadow-md border-2 border-blue-600 relative overflow-hidden"
              >
                {/* Top Badge Banner */}
                <div className="bg-slate-900 text-white -mx-6 -mt-6 p-4 mb-4 border-b-2 border-blue-600">
                  <p className="text-[12px] font-bold tracking-tight text-white">
                    {settings.companyName}
                  </p>
                  <p className="text-[9px] text-slate-400 font-medium uppercase tracking-wider">
                    កាតសម្គាល់វត្តមានការងារ (ATTENDANCE BADGE)
                  </p>
                </div>

                {/* Avatar & Info */}
                <div className="flex items-center gap-3 text-left mb-4 pb-3 border-b border-slate-200">
                  <img
                    src={selectedQrEmployee.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                    alt={selectedQrEmployee.name}
                    className="w-12 h-12 rounded-lg object-cover border-2 border-blue-600 shrink-0"
                  />
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm leading-tight">
                      {selectedQrEmployee.name}
                    </h4>
                    <p className="text-[11px] text-slate-600 font-medium">
                      {selectedQrEmployee.position}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {selectedQrEmployee.department}
                    </p>
                  </div>
                </div>

                {/* QR Code Image */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 inline-block mb-2 shadow-inner">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`QR Code for ${selectedQrEmployee.empId}`}
                      className="w-44 h-44 object-contain mx-auto"
                    />
                  ) : (
                    <div className="w-44 h-44 flex items-center justify-center text-xs text-slate-400">
                      កំពុងបង្កើត QR...
                    </div>
                  )}
                </div>

                <div className="font-mono font-extrabold text-base tracking-wider text-slate-900 mt-1">
                  {selectedQrEmployee.empId}
                </div>

                {/* PIN Code Badge Display for easy employee handover */}
                <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 bg-blue-50 border border-blue-200 rounded-full text-blue-800 text-[11px]">
                  <KeyRound className="w-3 h-3 text-blue-600" />
                  <span>កូដ PIN សម្ងាត់៖ <strong className="font-mono font-bold">{selectedQrEmployee.pinCode || '1234'}</strong></span>
                </div>

                <p className="text-[9px] text-slate-500 mt-2">
                  ប្រើប្រាស់សម្រាប់ស្កេន ចូល/ចេញ ការងារ និងចូលប្រើប្រព័ន្ធស្វ័យសេវា
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-center gap-3 pt-2">
                {qrDataUrl && (
                  <a
                    href={qrDataUrl}
                    download={`QR-${selectedQrEmployee.empId}-${selectedQrEmployee.name}.png`}
                    className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>ទាញយករូប QR</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>បោះពុម្ពកាត (Print)</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
