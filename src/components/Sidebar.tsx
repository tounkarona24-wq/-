import React from 'react';
import { 
  LayoutDashboard, 
  QrCode, 
  Users, 
  FileText, 
  CreditCard, 
  Settings, 
  ShieldCheck,
  ChevronRight,
  UserPlus,
  Smartphone,
  Download
} from 'lucide-react';
import { ActiveTab, AttendanceStats } from '../types';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  stats: AttendanceStats;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenAddToScreen?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  stats,
  isMobileOpen,
  onCloseMobile,
  onOpenAddToScreen,
}) => {
  const navItems = [
    {
      id: 'dashboard' as ActiveTab,
      labelKh: 'ផ្ទាំងគ្រប់គ្រង',
      labelEn: 'Dashboard',
      icon: LayoutDashboard,
      badge: `${stats.presentToday}/${stats.totalEmployees}`,
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      id: 'scanner' as ActiveTab,
      labelKh: 'ម៉ាស៊ីនស្កេនកាមេរ៉ា',
      labelEn: 'Camera Scanner (Admin)',
      icon: QrCode,
    },
    {
      id: 'shared-qr' as ActiveTab,
      labelKh: 'QR រួម & ស្ថានីយ៍ Kiosk',
      labelEn: 'Shared QR & Geofence',
      icon: QrCode,
      highlight: true,
      badge: 'ថ្មី (New)',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      id: 'register' as ActiveTab,
      labelKh: 'ចុះឈ្មោះបុគ្គលិក',
      labelEn: 'Register Employee',
      icon: UserPlus,
      badge: '+ ថ្មី',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    {
      id: 'employees' as ActiveTab,
      labelKh: 'គ្រប់គ្រងបុគ្គលិក',
      labelEn: 'Employees',
      icon: Users,
      badge: `${stats.totalEmployees}`,
      badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    {
      id: 'reports' as ActiveTab,
      labelKh: 'របាយការណ៍វត្តមាន',
      labelEn: 'Attendance Reports',
      icon: FileText,
    },
    {
      id: 'id-cards' as ActiveTab,
      labelKh: 'កាតសម្គាល់ QR & បោះពុម្ព',
      labelEn: 'ID Badges & QR Generator',
      icon: CreditCard,
    },
    {
      id: 'settings' as ActiveTab,
      labelKh: 'ការកំណត់ & ម៉ោងការងារ',
      labelEn: 'Settings & Rules',
      icon: Settings,
    },
  ];

  const handleItemClick = (id: ActiveTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`
          fixed lg:static top-0 bottom-0 left-0 z-50
          w-72 lg:w-64 bg-slate-900 text-slate-100
          border-r lg:border-r-0 lg:border border-slate-800 lg:rounded-2xl
          p-4 flex flex-col justify-between shadow-xl lg:shadow-sm
          transition-transform duration-300 ease-in-out
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="space-y-5">
          
          {/* Mobile Top Header */}
          <div className="lg:hidden flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white shadow-sm">
                A
              </div>
              <span className="font-bold text-sm text-white">ម៉ឺនុយមេ (Main Menu)</span>
            </div>
            <button 
              onClick={onCloseMobile}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          {/* Navigation Links */}
          <div className="space-y-1">
            <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              ម៉ឺនុយប្រព័ន្ធ (System Menu)
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item.id)}
                  className={`
                    w-full flex items-center justify-between px-3 py-2.5 rounded-lg font-medium text-xs sm:text-sm
                    transition-all group relative cursor-pointer
                    ${isActive 
                      ? 'bg-blue-600 text-white shadow-sm font-semibold' 
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div className={`
                      p-1.5 rounded-md transition-colors
                      ${isActive 
                        ? 'bg-blue-700 text-white' 
                        : 'bg-slate-800 text-slate-400 group-hover:text-blue-400 group-hover:bg-slate-700'
                      }
                    `}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold leading-tight">{item.labelKh}</p>
                      <p className={`text-[10px] ${isActive ? 'text-blue-100' : 'text-slate-400'}`}>{item.labelEn}</p>
                    </div>
                  </div>

                  {item.badge && (
                    <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded ${
                      isActive ? 'bg-white/20 text-white' : item.badgeColor
                    }`}>
                      {item.badge}
                    </span>
                  )}
                  
                  {isActive && !item.badge && (
                    <ChevronRight className="w-4 h-4 text-white" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Add to Home Screen Quick Action */}
          {onOpenAddToScreen && (
            <button
              type="button"
              onClick={() => {
                onOpenAddToScreen();
                onCloseMobile();
              }}
              className="w-full p-2.5 rounded-xl bg-gradient-to-r from-blue-900/60 to-indigo-900/60 border border-blue-500/30 hover:border-blue-400/50 flex items-center justify-between text-left transition-all cursor-pointer group shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors">
                    បន្ថែមលើអេក្រង់
                  </p>
                  <p className="text-[10px] text-blue-200/70">
                    Add to Home Screen
                  </p>
                </div>
              </div>
              <Download className="w-3.5 h-3.5 text-blue-400 group-hover:translate-y-0.5 transition-transform" />
            </button>
          )}

          {/* Quick Rules Card */}
          <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-400">
              <ShieldCheck className="w-4 h-4" />
              <span>បទបញ្ជាវត្តមាន (Rules)</span>
            </div>
            <ul className="text-[11px] text-slate-300 space-y-1.5 list-disc list-inside">
              <li><strong className="text-white">ម៉ោងចូល៖</strong> មុន/ត្រឹម ០៨:០០ (ទាន់ពេល)</li>
              <li><strong className="text-white">ក្រោយ ០៨:០០៖</strong> កត់ត្រា «មកយឺត»</li>
              <li><strong className="text-white">ស្កេនលើកទី១៖</strong> ចូលធ្វើការ (In)</li>
              <li><strong className="text-white">ស្កេនលើកទី២៖</strong> ចេញពីធ្វើការ (Out)</li>
            </ul>
          </div>

        </div>

        {/* Footer info */}
        <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-400 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="text-blue-400 font-semibold">កំណែជំនាន់ v2.4 (Pro)</span>
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <p className="text-[10px]">ប្រព័ន្ធកត់ត្រាវត្តមានបុគ្គលិកកម្ពុជា</p>
        </div>
      </aside>
    </>
  );
};
