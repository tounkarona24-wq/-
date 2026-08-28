import React, { useState, useEffect, useCallback } from 'react';
import { 
  AdminUser, 
  Employee, 
  AttendanceRecord, 
  WorkplaceSettings, 
  ActiveTab, 
  AttendanceStats,
  AttendanceSummaryItem,
  AuthSession
} from './types';
import { StorageService } from './utils/storage';
import { getTodayDateString } from './utils/khmerDate';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { EmployeeManagementView } from './components/EmployeeManagementView';
import { AttendanceReportView } from './components/AttendanceReportView';
import { IdCardsView } from './components/IdCardsView';
import { SettingsView } from './components/SettingsView';
import { SharedQrKioskView } from './components/SharedQrKioskView';
import { EmployeeRegisterView } from './components/EmployeeRegisterView';
import { EmployeePortalView } from './components/EmployeePortalView';
import { QrScannerModal } from './components/QrScannerModal';
import { AttendanceSuccessModal } from './components/AttendanceSuccessModal';
import { SelfCheckInModal } from './components/SelfCheckInModal';
import { AddToHomeScreenModal, AddToHomeScreenBanner } from './components/AddToHomeScreenModal';

export default function App() {
  // Authentication session state
  const [authSession, setAuthSession] = useState<AuthSession>(() => StorageService.getAuthSession());
  
  // Public view mode (when not authenticated: 'login', 'register', or 'kiosk')
  const [publicView, setPublicView] = useState<'login' | 'register' | 'kiosk'>('login');

  // Admin Tab State
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Add to Home Screen Modal State
  const [isAddToScreenOpen, setIsAddToScreenOpen] = useState(false);

  // App Data State
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [settings, setSettings] = useState<WorkplaceSettings>(() => StorageService.getSettings());
  const [stats, setStats] = useState<AttendanceStats>({
    totalEmployees: 0,
    presentToday: 0,
    lateToday: 0,
    absentToday: 0,
    onTimeToday: 0,
    attendanceRate: 0,
  });
  const [todaySummaryList, setTodaySummaryList] = useState<AttendanceSummaryItem[]>([]);

  // QR Scanner Modal State
  const [isScannerModalOpen, setIsScannerModalOpen] = useState(false);
  const [isSelfCheckInOpen, setIsSelfCheckInOpen] = useState(false);
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    type: 'CHECK_IN' | 'CHECK_OUT' | 'ALREADY_COMPLETED' | 'NOT_FOUND' | 'ERROR';
    message: string;
    employee?: Employee;
    record?: AttendanceRecord;
  } | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  // Check URL query parameters for direct self-checkin, register, or kiosk
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('action') === 'self-checkin') {
        setIsSelfCheckInOpen(true);
      } else if (params.get('action') === 'register') {
        setPublicView('register');
        setActiveTab('register');
      } else if (params.get('action') === 'kiosk') {
        setPublicView('kiosk');
      }
    }
  }, []);

  // Load / Refresh Data
  const loadData = useCallback(() => {
    const emps = StorageService.getEmployees();
    const recs = StorageService.getAttendanceRecords();
    const stt = StorageService.getSettings();
    const st = StorageService.getStatsForDate(getTodayDateString());
    const sumList = StorageService.getSummaryListForDate(getTodayDateString());

    setEmployees(emps);
    setRecords(recs);
    setSettings(stt);
    setStats(st);
    setTodaySummaryList(sumList);

    // Refresh active employee session profile if updated
    const currentSession = StorageService.getAuthSession();
    if (currentSession.role === 'EMPLOYEE' && currentSession.employee) {
      const freshEmp = emps.find(e => e.empId.toUpperCase() === currentSession.employee?.empId.toUpperCase());
      if (freshEmp) {
        setAuthSession(prev => ({ ...prev, employee: freshEmp }));
      }
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Admin Login
  const handleAdminLoginSuccess = (authenticatedAdmin: AdminUser) => {
    const session: AuthSession = {
      role: 'ADMIN',
      isAuthenticated: true,
      adminUser: authenticatedAdmin,
      loginTime: new Date().toISOString(),
    };
    StorageService.setAuthSession(session);
    setAuthSession(session);
    loadData();
  };

  // Handle Employee Login
  const handleEmployeeLoginSuccess = (employee: Employee) => {
    const session = StorageService.loginAsEmployee(employee);
    setAuthSession(session);
    loadData();
  };

  // Handle Logout
  const handleLogout = () => {
    StorageService.logout();
    setAuthSession({
      role: 'ADMIN',
      isAuthenticated: false,
    });
    setPublicView('login');
  };

  // Toggle Sound Setting
  const handleToggleSound = () => {
    const updated = { ...settings, soundEnabled: !settings.soundEnabled };
    StorageService.saveSettings(updated);
    setSettings(updated);
  };

  // Scan Result Callback
  const handleScanResult = (result: {
    success: boolean;
    type: 'CHECK_IN' | 'CHECK_OUT' | 'ALREADY_COMPLETED' | 'NOT_FOUND' | 'ERROR';
    message: string;
    employee?: Employee;
    record?: AttendanceRecord;
  }) => {
    setScanResult(result);
    setIsSuccessModalOpen(true);
    loadData();
  };

  // Reset to Demo
  const handleResetDemo = () => {
    StorageService.resetToDemo();
    loadData();
  };

  // ----------------------------------------------------
  // CASE 1: LOGGED IN AS EMPLOYEE (Employee Self-Service Portal)
  // ----------------------------------------------------
  if (authSession.isAuthenticated && authSession.role === 'EMPLOYEE' && authSession.employee) {
    return (
      <>
        {/* Add to Screen Banner */}
        <AddToHomeScreenBanner onOpenModal={() => setIsAddToScreenOpen(true)} />

        <EmployeePortalView
          employee={authSession.employee}
          settings={settings}
          onLogout={handleLogout}
          onSwitchToAdmin={() => {
            handleLogout();
            setPublicView('login');
          }}
          onEmployeeUpdated={(updated) => {
            setAuthSession(prev => ({ ...prev, employee: updated }));
            loadData();
          }}
          onOpenAddToScreen={() => setIsAddToScreenOpen(true)}
        />

        {/* Add to Home Screen Modal Guide */}
        <AddToHomeScreenModal
          isOpen={isAddToScreenOpen}
          onClose={() => setIsAddToScreenOpen(false)}
        />

        {/* Global Attendance Success Modal */}
        <AttendanceSuccessModal
          isOpen={isSuccessModalOpen}
          onClose={() => setIsSuccessModalOpen(false)}
          result={scanResult}
        />
      </>
    );
  }

  // ----------------------------------------------------
  // CASE 2: NOT AUTHENTICATED (Public Mode)
  // ----------------------------------------------------
  if (!authSession.isAuthenticated) {
    
    // View 2.1: Employee Registration Form
    if (publicView === 'register') {
      return (
        <div className="min-h-screen bg-[#F1F5F9] flex flex-col">
          {/* Add to Screen Banner */}
          <AddToHomeScreenBanner onOpenModal={() => setIsAddToScreenOpen(true)} />

          <div className="flex-1 py-8 px-4 sm:px-6">
            <div className="max-w-5xl mx-auto space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setPublicView('login')}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>← ត្រឡប់ទៅផ្ទាំងចូលគណនី (Back to Login)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAddToScreenOpen(true)}
                  className="text-xs font-bold text-slate-700 hover:text-blue-700 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>📱 បន្ថែមលើអេក្រង់</span>
                </button>
              </div>

              <EmployeeRegisterView
                settings={settings}
                onEmployeeRegistered={() => {
                  loadData();
                }}
                onNavigateToDashboard={() => setPublicView('login')}
                onGoToEmployeePortal={(newEmployee) => {
                  handleEmployeeLoginSuccess(newEmployee);
                }}
                onOpenSelfCheckIn={() => {
                  setIsSelfCheckInOpen(true);
                }}
              />
            </div>
          </div>

          {/* Add to Home Screen Modal */}
          <AddToHomeScreenModal
            isOpen={isAddToScreenOpen}
            onClose={() => setIsAddToScreenOpen(false)}
          />

          {/* Employee Self Check-In Modal */}
          <SelfCheckInModal
            isOpen={isSelfCheckInOpen}
            onClose={() => setIsSelfCheckInOpen(false)}
            employees={employees}
            settings={settings}
            onSuccess={handleScanResult}
            onNavigateToRegister={() => setPublicView('register')}
          />

          {/* Attendance Success / Feedback Modal */}
          <AttendanceSuccessModal
            isOpen={isSuccessModalOpen}
            onClose={() => setIsSuccessModalOpen(false)}
            result={scanResult}
          />
        </div>
      );
    }

    // View 2.2: Shared QR Station Kiosk Mode
    if (publicView === 'kiosk') {
      return (
        <div className="min-h-screen bg-[#F1F5F9] flex flex-col">
          {/* Add to Screen Banner */}
          <AddToHomeScreenBanner onOpenModal={() => setIsAddToScreenOpen(true)} />

          <div className="flex-1 p-4 sm:p-6">
            <div className="max-w-5xl mx-auto space-y-4">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setPublicView('login')}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>← ផ្ទាំងចូលគណនី (Back to Login)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAddToScreenOpen(true)}
                  className="text-xs font-bold text-slate-700 hover:text-blue-700 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>📱 បន្ថែមលើអេក្រង់</span>
                </button>
              </div>

              <SharedQrKioskView
                settings={settings}
                employees={employees}
                onScanResult={handleScanResult}
                onNavigateToSettings={() => setPublicView('login')}
                onNavigateToRegister={() => setPublicView('register')}
              />
            </div>
          </div>

          {/* Add to Home Screen Modal */}
          <AddToHomeScreenModal
            isOpen={isAddToScreenOpen}
            onClose={() => setIsAddToScreenOpen(false)}
          />

          {/* Self check-in modal */}
          <SelfCheckInModal
            isOpen={isSelfCheckInOpen}
            onClose={() => setIsSelfCheckInOpen(false)}
            employees={employees}
            settings={settings}
            onSuccess={handleScanResult}
            onNavigateToRegister={() => setPublicView('register')}
          />

          {/* Attendance Success Modal */}
          <AttendanceSuccessModal
            isOpen={isSuccessModalOpen}
            onClose={() => setIsSuccessModalOpen(false)}
            result={scanResult}
          />
        </div>
      );
    }

    // View 2.3: Login (Employee & Admin)
    return (
      <div className="relative min-h-screen flex flex-col bg-slate-900">
        {/* Add to Screen Banner */}
        <AddToHomeScreenBanner onOpenModal={() => setIsAddToScreenOpen(true)} />

        <div className="flex-1 flex flex-col justify-center">
          <LoginView
            onLoginSuccess={handleAdminLoginSuccess}
            onEmployeeLogin={handleEmployeeLoginSuccess}
            settings={settings}
            employees={employees}
            onNavigateToRegister={() => setPublicView('register')}
            onNavigateToKiosk={() => setPublicView('kiosk')}
            onOpenAddToScreen={() => setIsAddToScreenOpen(true)}
          />
        </div>

        {/* Add to Home Screen Modal */}
        <AddToHomeScreenModal
          isOpen={isAddToScreenOpen}
          onClose={() => setIsAddToScreenOpen(false)}
        />

        {/* Global Self Check-in modal if triggered by query */}
        <SelfCheckInModal
          isOpen={isSelfCheckInOpen}
          onClose={() => setIsSelfCheckInOpen(false)}
          employees={employees}
          settings={settings}
          onSuccess={handleScanResult}
          onNavigateToRegister={() => setPublicView('register')}
        />

        {/* Attendance Success Modal */}
        <AttendanceSuccessModal
          isOpen={isSuccessModalOpen}
          onClose={() => setIsSuccessModalOpen(false)}
          result={scanResult}
        />
      </div>
    );
  }

  // ----------------------------------------------------
  // CASE 3: LOGGED IN AS ADMIN (Full HR / Admin Management System)
  // ----------------------------------------------------
  const adminUser = authSession.adminUser || {
    username: 'admin',
    name: 'អ្នកគ្រប់គ្រងប្រព័ន្ធ (System Admin)',
    role: 'Administrator',
    isAuthenticated: true,
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#1E293B] flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Add to Screen Banner */}
      <AddToHomeScreenBanner onOpenModal={() => setIsAddToScreenOpen(true)} />

      {/* Top Navigation Bar */}
      <Navbar
        auth={adminUser}
        settings={settings}
        onLogout={handleLogout}
        onOpenScanner={() => setIsScannerModalOpen(true)}
        onToggleMobileSidebar={() => setIsMobileSidebarOpen(prev => !prev)}
        onToggleSound={handleToggleSound}
        isMobileSidebarOpen={isMobileSidebarOpen}
        onOpenAddToScreen={() => setIsAddToScreenOpen(true)}
      />

      {/* Main Layout Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-6 flex gap-6">
        
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            if (tab === 'scanner') {
              setIsScannerModalOpen(true);
            } else {
              setActiveTab(tab);
            }
          }}
          stats={stats}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onOpenAddToScreen={() => setIsAddToScreenOpen(true)}
        />

        {/* Dynamic Main Content View */}
        <main className="flex-1 min-w-0">
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={stats}
              todaySummaryList={todaySummaryList}
              settings={settings}
              onOpenScanner={() => setIsScannerModalOpen(true)}
              onNavigateToReports={() => setActiveTab('reports')}
              onNavigateToEmployees={() => setActiveTab('employees')}
              onNavigateToSharedQr={() => setActiveTab('shared-qr')}
              onNavigateToRegister={() => setActiveTab('register')}
            />
          )}

          {activeTab === 'register' && (
            <EmployeeRegisterView
              settings={settings}
              onEmployeeRegistered={() => {
                loadData();
              }}
              onNavigateToDashboard={() => setActiveTab('dashboard')}
              onGoToEmployeePortal={(newEmployee) => {
                handleEmployeeLoginSuccess(newEmployee);
              }}
              onOpenSelfCheckIn={() => {
                setIsSelfCheckInOpen(true);
              }}
            />
          )}

          {activeTab === 'employees' && (
            <EmployeeManagementView
              employees={employees}
              settings={settings}
              onRefresh={loadData}
              onOpenPortalAsEmployee={(emp) => {
                handleEmployeeLoginSuccess(emp);
              }}
            />
          )}

          {activeTab === 'reports' && (
            <AttendanceReportView
              records={records}
              employees={employees}
              onRefresh={loadData}
            />
          )}

          {activeTab === 'id-cards' && (
            <IdCardsView
              employees={employees}
              settings={settings}
            />
          )}

          {activeTab === 'shared-qr' && (
            <SharedQrKioskView
              settings={settings}
              employees={employees}
              onScanResult={handleScanResult}
              onNavigateToSettings={() => setActiveTab('settings')}
              onNavigateToRegister={() => setActiveTab('register')}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={(newSettings) => {
                setSettings(newSettings);
                loadData();
              }}
              onResetDemo={handleResetDemo}
            />
          )}
        </main>

      </div>

      {/* Floating Scan Action Button */}
      <div className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40 flex flex-col items-center group no-print">
        <button
          type="button"
          onClick={() => setIsScannerModalOpen(true)}
          className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-105 transition-all border-4 border-white cursor-pointer active:scale-95"
          title="ស្កែនវត្តមាន (Scan Now)"
        >
          <svg className="w-7 h-7 sm:w-8 sm:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
          </svg>
        </button>
        <span className="mt-1.5 bg-slate-900 text-white text-[10px] px-2.5 py-1 rounded-md shadow-lg opacity-0 group-hover:opacity-100 transition-opacity font-bold uppercase tracking-wider whitespace-nowrap">
          ស្កែនវត្តមាន (Scan Now)
        </span>
      </div>

      {/* QR Code Camera Scanner Modal (Admin View) */}
      <QrScannerModal
        isOpen={isScannerModalOpen}
        onClose={() => setIsScannerModalOpen(false)}
        settings={settings}
        onScanResult={handleScanResult}
      />

      {/* Employee Self Check-In Modal (GPS Geofence) */}
      <SelfCheckInModal
        isOpen={isSelfCheckInOpen}
        onClose={() => setIsSelfCheckInOpen(false)}
        employees={employees}
        settings={settings}
        onSuccess={handleScanResult}
        onNavigateToRegister={() => {
          setIsSelfCheckInOpen(false);
          setActiveTab('register');
        }}
      />

      {/* Attendance Success / Feedback Modal */}
      <AttendanceSuccessModal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        result={scanResult}
      />

      {/* Add to Home Screen Modal */}
      <AddToHomeScreenModal
        isOpen={isAddToScreenOpen}
        onClose={() => setIsAddToScreenOpen(false)}
      />

    </div>
  );
}
