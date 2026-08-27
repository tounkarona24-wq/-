import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { 
  QrCode, 
  MapPin, 
  Clock, 
  Printer, 
  Maximize2, 
  Minimize2, 
  Copy, 
  Check, 
  Building2, 
  ShieldCheck, 
  Smartphone, 
  Share2, 
  Navigation,
  Compass,
  ArrowRight,
  ExternalLink,
  HelpCircle,
  Users,
  UserPlus
} from 'lucide-react';
import { WorkplaceSettings, Employee, AttendanceRecord } from '../types';
import { formatKhmerDate, getCurrentTimeString } from '../utils/khmerDate';
import { formatDistanceKhmer } from '../utils/geoUtils';
import { SelfCheckInModal } from './SelfCheckInModal';

interface SharedQrKioskViewProps {
  settings: WorkplaceSettings;
  employees: Employee[];
  onScanResult: (result: {
    success: boolean;
    type: 'CHECK_IN' | 'CHECK_OUT' | 'ALREADY_COMPLETED' | 'NOT_FOUND' | 'ERROR';
    message: string;
    employee?: Employee;
    record?: AttendanceRecord;
  }) => void;
  onNavigateToSettings: () => void;
  onNavigateToRegister?: () => void;
}

export const SharedQrKioskView: React.FC<SharedQrKioskViewProps> = ({
  settings,
  employees,
  onScanResult,
  onNavigateToSettings,
  onNavigateToRegister,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [currentTime, setCurrentTime] = useState<string>(getCurrentTimeString());
  const [todayDateKh, setTodayDateKh] = useState<string>(formatKhmerDate());
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [isFullScreen, setIsFullScreen] = useState<boolean>(false);
  const [isSelfCheckInOpen, setIsSelfCheckInOpen] = useState<boolean>(false);
  
  const kioskRef = useRef<HTMLDivElement>(null);

  // Generate self-check-in station URL / payload
  const checkInUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}${window.location.pathname}?action=self-checkin&company=${encodeURIComponent(settings.companyName)}`
    : `https://workplace.kh/checkin?station=main`;

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(getCurrentTimeString());
      setTodayDateKh(formatKhmerDate());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Generate High-Res QR Code
  useEffect(() => {
    QRCode.toDataURL(checkInUrl, {
      width: 450,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('QR generation error:', err));
  }, [checkInUrl]);

  // Handle Fullscreen Toggle
  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      kioskRef.current?.requestFullscreen().catch((err) => {
        console.error('Error attempting fullscreen:', err);
      });
      setIsFullScreen(true);
    } else {
      document.exitFullscreen().catch((err) => {
        console.error('Error exiting fullscreen:', err);
      });
      setIsFullScreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Handle Copy Link
  const handleCopyLink = () => {
    navigator.clipboard.writeText(checkInUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Handle Print Poster
  const handlePrint = () => {
    window.print();
  };

  const office = settings.officeLocation;

  return (
    <div className="space-y-6">
      
      {/* Top Header & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs no-print">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-md bg-blue-50 text-blue-600 border border-blue-200">
              <QrCode className="w-4 h-4" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">
              កូដ QR រួមសម្រាប់ស្កេនវត្តមាន (Shared Station QR)
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            ដាក់តាំងលើ Tablet/iPad, TV ឬបោះពុម្ពបិទលើជញ្ជាំង ដើម្បីឱ្យបុគ្គលិកស្កេនកត់ត្រាវត្តមានដោយខ្លួនឯង
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {onNavigateToRegister && (
            <button
              type="button"
              onClick={onNavigateToRegister}
              className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-indigo-600" />
              <span>+ ចុះឈ្មោះបុគ្គលិកថ្មី</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsSelfCheckInOpen(true)}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <Smartphone className="w-4 h-4" />
            <span>សាកល្បងស្កេនផ្ទាល់ (Self Check-In)</span>
          </button>

          <button
            type="button"
            onClick={toggleFullScreen}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="បើក Fullscreen Kiosk Mode"
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span>{isFullScreen ? 'បិទ Fullscreen' : 'Kiosk Mode'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="បោះពុម្ព Poster បិទលើជញ្ជាំង"
          >
            <Printer className="w-4 h-4" />
            <span>បោះពុម្ព Poster</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copiedLink ? 'បានចម្លង!' : 'ចម្លង Link'}</span>
          </button>
        </div>
      </div>

      {/* Main Kiosk Card */}
      <div 
        ref={kioskRef}
        className={`bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col ${
          isFullScreen ? 'p-8 min-h-screen justify-center items-center bg-slate-900 text-white' : 'p-6 sm:p-8'
        }`}
      >
        <div className={`w-full ${isFullScreen ? 'max-w-3xl' : 'max-w-4xl'} mx-auto space-y-8`}>
          
          {/* Kiosk Branding Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5" />
              <span>{settings.companyName}</span>
            </div>
            
            <h2 className={`font-bold tracking-tight ${isFullScreen ? 'text-3xl text-white' : 'text-2xl text-slate-900'}`}>
              ស្ថានីយ៍ស្កេនវត្តមានការិយាល័យ (Workplace Attendance Station)
            </h2>
            
            <p className={`text-xs sm:text-sm ${isFullScreen ? 'text-slate-300' : 'text-slate-500'}`}>
              សូមបើកកាមេរ៉ាទូរស័ព្ទដៃរបស់អ្នកដើម្បីស្កេនកូដ QR ខាងក្រោមនេះ
            </p>
          </div>

          {/* Live Digital Clock & Geofence Badge */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Cambodia Clock */}
            <div className={`p-4 rounded-xl border flex items-center justify-between ${
              isFullScreen ? 'bg-slate-800/90 border-slate-700' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600">
                  <Clock className="w-4 h-4" />
                  <span>ម៉ោងកម្ពុជាបច្ចុប្បន្ន (Live Time)</span>
                </div>
                <p className={`text-xs ${isFullScreen ? 'text-slate-300' : 'text-slate-600'}`}>
                  {todayDateKh}
                </p>
              </div>
              <div className="text-right">
                <span className={`font-mono font-bold text-2xl sm:text-3xl tracking-wider ${
                  isFullScreen ? 'text-emerald-400' : 'text-slate-900'
                }`}>
                  {currentTime}
                </span>
                <span className="block text-[10px] text-slate-400 font-medium">
                  កំណត់ម៉ោងចូល៖ មុន {settings.workStartTime}
                </span>
              </div>
            </div>

            {/* Office Location & Geofencing Card */}
            <div className={`p-4 rounded-xl border flex items-center justify-between ${
              isFullScreen ? 'bg-slate-800/90 border-slate-700' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="space-y-0.5 min-w-0 flex-1 pr-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                  <MapPin className="w-4 h-4" />
                  <span className="truncate">{office.name || 'ទីតាំងការិយាល័យកណ្តាល'}</span>
                </div>
                <p className={`text-[11px] truncate ${isFullScreen ? 'text-slate-300' : 'text-slate-600'}`}>
                  {office.address || `${office.latitude.toFixed(4)}° N, ${office.longitude.toFixed(4)}° E`}
                </p>
                <div className="flex items-center gap-2 pt-0.5">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                    រង្វង់ Geofence: {formatDistanceKhmer(office.radiusMeters)}
                  </span>
                  {office.enabled ? (
                    <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> GPS សកម្ម
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400">GPS អសកម្ម</span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onNavigateToSettings}
                className="no-print px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold shrink-0 cursor-pointer shadow-xs transition-colors"
              >
                កែប្រែទីតាំង
              </button>
            </div>

          </div>

          {/* QR Code Center Display */}
          <div className="flex flex-col items-center justify-center p-6 sm:p-10 bg-gradient-to-b from-slate-50 to-white border-2 border-dashed border-slate-300 rounded-2xl relative">
            
            {/* Animated Laser Scanning Line */}
            <div className="w-72 h-72 sm:w-80 sm:h-80 bg-white p-4 rounded-2xl shadow-xl border-4 border-blue-600 relative flex items-center justify-center">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Shared Attendance QR Code"
                  className="w-full h-full object-contain rounded-lg"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-400 gap-2">
                  <QrCode className="w-12 h-12 animate-pulse" />
                  <span className="text-xs">កំពុងបង្កើត QR Code...</span>
                </div>
              )}

              {/* Station Badge overlay in center */}
              <div className="absolute top-2 right-2 bg-blue-600 text-white text-[9px] font-mono font-bold px-2 py-0.5 rounded-full shadow-xs">
                STATION-HQ
              </div>
            </div>

            <div className="mt-4 text-center space-y-1">
              <span className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-mono text-xs font-bold">
                SCAN TO CHECK IN / OUT
              </span>
              <p className="text-xs text-slate-500 font-medium">
                ស្កេនលើកទី១ = ចូលធ្វើការ (In) • ស្កេនលើកទី២ = ចេញពីធ្វើការ (Out)
              </p>
            </div>
          </div>

          {/* Step-by-Step Instructions */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
            
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-center">
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center mx-auto">
                1
              </div>
              <h4 className="font-bold text-xs text-slate-900">បើកកាមេរ៉ាស្កេន</h4>
              <p className="text-[11px] text-slate-500 leading-tight">
                ប្រើកាមេរ៉ាទូរស័ព្ទ ឬកម្មវិធី QR Scanner ស្កេនរូបកូដខាងលើ
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-center">
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center mx-auto">
                2
              </div>
              <h4 className="font-bold text-xs text-slate-900">អនុញ្ញាតទីតាំង GPS</h4>
              <p className="text-[11px] text-slate-500 leading-tight">
                ចុច «Allow Location» ដើម្បីបញ្ជាក់ថាអ្នកនៅកន្លែងធ្វើការ
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-center">
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center mx-auto">
                3
              </div>
              <h4 className="font-bold text-xs text-slate-900">ជ្រើសរើសឈ្មោះ</h4>
              <p className="text-[11px] text-slate-500 leading-tight">
                ជ្រើសរើសឈ្មោះ ឬវាយលេខកូដសម្គាល់បុគ្គលិករបស់អ្នក
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-center">
              <div className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center mx-auto">
                4
              </div>
              <h4 className="font-bold text-xs text-slate-900">កត់ត្រាជោគជ័យ</h4>
              <p className="text-[11px] text-slate-500 leading-tight">
                ទទួលការបញ្ជាក់វត្តមានភ្លាមៗ និងទិន្នន័យត្រូវបានកត់ត្រា
              </p>
            </div>

          </div>

        </div>
      </div>

      {/* Printable Poster Section (Formatted cleanly for window.print()) */}
      <div className="hidden print:block p-8 bg-white text-slate-900 text-center font-sans space-y-6">
        <div className="border-b-2 border-slate-900 pb-4">
          <h1 className="text-3xl font-bold">{settings.companyName}</h1>
          <p className="text-sm text-slate-600 mt-1">{settings.companySubtitle}</p>
        </div>

        <div className="py-4">
          <h2 className="text-2xl font-bold text-slate-900">
            ស្កេនវត្តមានបុគ្គលិក (Employee Attendance Scan)
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            ទីតាំង៖ {office.name} ({office.address || 'ការិយាល័យកណ្តាល'})
          </p>
        </div>

        <div className="flex justify-center my-6">
          <div className="p-4 border-4 border-slate-900 rounded-2xl inline-block">
            {qrDataUrl && (
              <img src={qrDataUrl} alt="Attendance QR Poster" className="w-72 h-72 object-contain" />
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto text-left text-xs bg-slate-100 p-4 rounded-xl border border-slate-300">
          <div>
            <strong className="block text-slate-900">ម៉ោងចូលធ្វើការ៖</strong>
            <span>មុន {settings.workStartTime} (ទាន់ពេល)</span>
          </div>
          <div>
            <strong className="block text-slate-900">ម៉ោងចេញពីធ្វើការ៖</strong>
            <span>ចាប់ពី {settings.workEndTime} តទៅ</span>
          </div>
          <div className="col-span-2 pt-2 border-t border-slate-200">
            <strong className="block text-slate-900">លក្ខខណ្ឌសុវត្ថិភាព GPS៖</strong>
            <span>ត្រូវស្ថិតក្នុងបរិវេណ {formatDistanceKhmer(office.radiusMeters)} ពីការិយាល័យ</span>
          </div>
        </div>
      </div>

      {/* Self Check-In Simulator Modal */}
      <SelfCheckInModal
        isOpen={isSelfCheckInOpen}
        onClose={() => setIsSelfCheckInOpen(false)}
        employees={employees}
        settings={settings}
        onSuccess={onScanResult}
      />

    </div>
  );
};
