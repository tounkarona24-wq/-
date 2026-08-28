import React, { useState, useEffect } from 'react';
import { 
  QrCode, 
  LogOut, 
  Clock, 
  Calendar, 
  Volume2, 
  VolumeX, 
  Menu, 
  X, 
  Building2,
  Sparkles,
  Smartphone,
  Download
} from 'lucide-react';
import { AdminUser, WorkplaceSettings } from '../types';
import { formatKhmerDate, getCurrentTimeString } from '../utils/khmerDate';

interface NavbarProps {
  auth: AdminUser;
  settings: WorkplaceSettings;
  onLogout: () => void;
  onOpenScanner: () => void;
  onToggleMobileSidebar: () => void;
  onToggleSound: () => void;
  isMobileSidebarOpen: boolean;
  onOpenAddToScreen?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  auth,
  settings,
  onLogout,
  onOpenScanner,
  onToggleMobileSidebar,
  onToggleSound,
  isMobileSidebarOpen,
  onOpenAddToScreen,
}) => {
  const [time, setTime] = useState<string>(getCurrentTimeString());
  const [date, setDate] = useState<string>(formatKhmerDate());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(getCurrentTimeString());
      setDate(formatKhmerDate());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 text-slate-800 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
          
          {/* Left: Mobile Menu Toggle & Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleMobileSidebar}
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Toggle menu"
            >
              {isMobileSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shadow-md text-white font-bold">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold tracking-tight text-slate-900 line-clamp-1">
                    ប្រព័ន្ធគ្រប់គ្រងវត្តមាន (AMS PRO)
                  </h1>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    Live
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium line-clamp-1">
                  {settings.companyName || 'Workplace Attendance Management System'}
                </p>
              </div>
            </div>
          </div>

          {/* Center: Live Date & Clock */}
          <div className="hidden md:flex items-center gap-4 bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl shadow-xs">
            <div className="flex items-center gap-2 text-slate-600 text-xs border-r border-slate-200 pr-3 font-medium">
              <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="whitespace-nowrap">{date}</span>
            </div>
            <div className="flex items-center gap-2 text-blue-600 text-sm font-bold tracking-wider">
              <Clock className="w-4 h-4 text-blue-600" />
              <span className="font-mono text-base font-extrabold">{time}</span>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick QR Scanner Launch Button */}
            <button
              type="button"
              onClick={onOpenScanner}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3.5 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <QrCode className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              <span className="hidden sm:inline">ស្កេន QR វត្តមាន</span>
              <span className="sm:hidden font-semibold">ស្កេន QR</span>
            </button>

            {/* Add to Screen / Install Button */}
            {onOpenAddToScreen && (
              <button
                type="button"
                onClick={onOpenAddToScreen}
                title="បន្ថែមទៅអេក្រង់ដើម (Add to Home Screen)"
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition-all cursor-pointer shadow-2xs"
              >
                <Smartphone className="w-4 h-4 text-blue-600" />
                <span className="hidden md:inline">បន្ថែមលើអេក្រង់</span>
              </button>
            )}

            {/* Sound Mute/Unmute */}
            <button
              type="button"
              onClick={onToggleSound}
              title={settings.soundEnabled ? 'បិទសំឡេង' : 'បើកសំឡេង'}
              className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-blue-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {/* User Profile & Logout */}
            <div className="flex items-center gap-2 border-l border-slate-200 pl-2 sm:pl-3">
              <div className="hidden xl:block text-right">
                <p className="text-xs font-semibold text-slate-800">{auth.name}</p>
                <p className="text-[10px] text-blue-600 font-mono">@{auth.username}</p>
              </div>
              
              <button
                type="button"
                onClick={onLogout}
                title="ចាកចេញ (Logout)"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-semibold transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ចាកចេញ</span>
              </button>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
