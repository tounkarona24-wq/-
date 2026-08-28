import React, { useState, useEffect, useCallback } from 'react';
import { 
  Smartphone, 
  Share2, 
  PlusSquare, 
  Download, 
  X, 
  Check, 
  Copy, 
  ExternalLink, 
  Sparkles, 
  Layers, 
  Compass, 
  MoreVertical, 
  Info,
  Monitor,
  ChevronRight,
  ShieldCheck,
  Zap,
  ArrowDown
} from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface AddToHomeScreenModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddToHomeScreenModal: React.FC<AddToHomeScreenModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [deviceType, setDeviceType] = useState<'ios' | 'android' | 'desktop'>('android');
  const [browserType, setBrowserType] = useState<string>('chrome');
  const [isInAppBrowser, setIsInAppBrowser] = useState<boolean>(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalling, setIsInstalling] = useState<boolean>(false);
  const [installSuccess, setInstallSuccess] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Detect Device and Browser
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const ua = navigator.userAgent || navigator.vendor || (window as unknown as { opera?: string }).opera || '';
    
    // In-app browsers detection (Telegram, FB, Messenger, Instagram, TikTok, Line)
    const inApp = /FBAN|FBAV|Instagram|Line|Twitter|Telegram|TikTok|Messenger/i.test(ua);
    setIsInAppBrowser(inApp);

    // iOS Detection
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    
    // Android Detection
    const isAndroid = /android/i.test(ua);

    if (isIOS) {
      setDeviceType('ios');
      setBrowserType(/CriOS/i.test(ua) ? 'chrome' : /FxiOS/i.test(ua) ? 'firefox' : 'safari');
    } else if (isAndroid) {
      setDeviceType('android');
      setBrowserType(/SamsungBrowser/i.test(ua) ? 'samsung' : 'chrome');
    } else {
      setDeviceType('desktop');
      setBrowserType(/Edg/i.test(ua) ? 'edge' : /Chrome/i.test(ua) ? 'chrome' : 'other');
    }

    // Capture native PWA install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Capture when app is already installed
    window.addEventListener('appinstalled', () => {
      setInstallSuccess(true);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // 1-Click Native Install Prompt handler (Chrome / Android / Desktop)
  const handleNativeInstall = async () => {
    if (!deferredPrompt) return;
    setIsInstalling(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstallSuccess(true);
      }
    } catch {
      // ignore
    } finally {
      setIsInstalling(false);
      setDeferredPrompt(null);
    }
  };

  // Copy app URL to clipboard
  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = window.location.origin + window.location.pathname;
      navigator.clipboard.writeText(url).then(() => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto animate-fadeIn no-print">
      
      {/* Modal Container */}
      <div 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header with App Graphic */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-5 sm:p-6 text-white relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3.5 pr-8">
            <div className="w-13 h-13 rounded-2xl bg-white text-blue-600 p-2 shadow-lg flex items-center justify-center shrink-0">
              <svg className="w-full h-full text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <rect x="3" y="3" width="7" height="7" rx="1.5" strokeWidth="2.5" stroke="currentColor"/>
                <rect x="14" y="3" width="7" height="7" rx="1.5" strokeWidth="2.5" stroke="currentColor"/>
                <rect x="3" y="14" width="7" height="7" rx="1.5" strokeWidth="2.5" stroke="currentColor"/>
                <path d="M14 17l2 2 5-5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" stroke="#10b981"/>
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold">
                  បន្ថែមទៅអេក្រង់ដើម (Add to Screen)
                </h3>
                <span className="bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold px-2 py-0.2 rounded-full">
                  PWA
                </span>
              </div>
              <p className="text-xs text-blue-100 mt-0.5">
                ដំឡើងដើម្បីប្រើប្រាស់ដូចកម្មវិធី App លើទូរស័ព្ទដៃ ដោយមិនបាច់បើក Browser
              </p>
            </div>
          </div>

          {/* Device Tabs Selector */}
          <div className="flex items-center gap-1.5 mt-5 p-1 bg-black/20 rounded-xl">
            <button
              type="button"
              onClick={() => setDeviceType('ios')}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                deviceType === 'ios'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>iOS / iPhone</span>
            </button>
            <button
              type="button"
              onClick={() => setDeviceType('android')}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                deviceType === 'android'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Android</span>
            </button>
            <button
              type="button"
              onClick={() => setDeviceType('desktop')}
              className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                deviceType === 'desktop'
                  ? 'bg-white text-blue-900 shadow-xs'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>កុំព្យូទ័រ (PC)</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[70vh] overflow-y-auto">

          {/* In-app browser alert */}
          {isInAppBrowser && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-amber-900 text-xs animate-fadeIn">
              <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold">អ្នកកំពុងបើកក្នុង In-App Browser (Telegram/Facebook)</span>
                <p className="text-amber-800 leading-relaxed">
                  សូមចុចសញ្ញាចុច 3 (⋮) នៅជ្រុងខាងលើ ឬខាងក្រោម រួចជ្រើសរើស <strong className="text-amber-950">"Open in Safari / Chrome"</strong> ទើបអាចបន្ថែមទៅអេក្រង់ដើមបាន។
                </p>
              </div>
            </div>
          )}

          {/* Native 1-Tap Install Button (if browser supports it) */}
          {deferredPrompt && (
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-300 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <Download className="w-5 h-5 animate-bounce" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-emerald-950">
                    ដំឡើងកម្មវិធីដោយស្វ័យប្រវត្តិ (1-Click Install)
                  </h4>
                  <p className="text-[11px] text-emerald-700">
                    ចុចប៊ូតុងខាងក្រោមដើម្បីដំឡើង AMS ទៅលើអេក្រង់ដើមភ្លាមៗ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleNativeInstall}
                disabled={isInstalling}
                className="w-full sm:w-auto px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all active:scale-98"
              >
                <Zap className="w-4 h-4" />
                <span>{isInstalling ? 'កំពុងដំឡើង...' : 'ដំឡើងឥឡូវនេះ (Install)'}</span>
              </button>
            </div>
          )}

          {/* Success Message */}
          {installSuccess && (
            <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center gap-3 text-emerald-900 text-xs">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <span className="font-bold">
                🎉 បានដំឡើងកម្មវិធីទៅលើអេក្រង់ដើមជោគជ័យ! អ្នកអាចបើកពីលើ Home Screen បានគ្រប់ពេលវេលា។
              </span>
            </div>
          )}

          {/* ---------------------------------------------------- */}
          {/* STEP BY STEP GUIDES BY DEVICE TYPE */}
          {/* ---------------------------------------------------- */}

          {/* 1. iOS / iPhone Guide */}
          {deviceType === 'ios' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-blue-600" />
                  <span>របៀបបន្ថែមលើ iPhone / iPad (Safari)៖</span>
                </span>
                <span className="text-[11px] text-slate-500 font-medium">៣ ជំហានងាយៗ</span>
              </div>

              {/* Step 1 */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  1
                </div>
                <div className="space-y-1 text-xs">
                  <p className="font-bold text-slate-900">
                    ចុចប៊ូតុងចែករំលែក <span className="inline-flex items-center px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-mono font-bold">Share <Share2 className="w-3 h-3 ml-1 inline" /></span>
                  </p>
                  <p className="text-slate-600 text-[11px]">
                    នៅរបារខាងក្រោមនៃកម្មវិធី Safari (Safari bottom toolbar)
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  2
                </div>
                <div className="space-y-1 text-xs">
                  <p className="font-bold text-slate-900">
                    អូសចុះក្រោម រួចចុចលើ <span className="inline-flex items-center px-1.5 py-0.5 bg-slate-200 text-slate-900 rounded font-bold">"Add to Home Screen" <PlusSquare className="w-3 h-3 ml-1 inline" /></span>
                  </p>
                  <p className="text-slate-600 text-[11px]">
                    (ឬ "បន្ថែមទៅអេក្រង់ដើម" ប្រសិនបើភាសាខ្មែរ)
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  3
                </div>
                <div className="space-y-1 text-xs">
                  <p className="font-bold text-slate-900">
                    ចុចពាក្យ <span className="inline-flex items-center px-2 py-0.5 bg-blue-600 text-white rounded font-bold">Add</span> នៅជ្រុងខាងលើស្តាំ
                  </p>
                  <p className="text-slate-600 text-[11px]">
                    រួចរាល់! Icon កម្មវិធីនឹងបង្ហាញនៅលើ Home Screen របស់អ្នក។
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 2. Android Guide */}
          {deviceType === 'android' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-600" />
                  <span>របៀបបន្ថែមលើ Android (Chrome / Samsung)៖</span>
                </span>
                <span className="text-[11px] text-slate-500 font-medium">២ ជំហានងាយៗ</span>
              </div>

              {/* Step 1 */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  1
                </div>
                <div className="space-y-1 text-xs">
                  <p className="font-bold text-slate-900">
                    ចុចសញ្ញាចុចបី <span className="inline-flex items-center px-1.5 py-0.5 bg-slate-200 text-slate-900 rounded font-mono font-bold">Menu <MoreVertical className="w-3 h-3 ml-1 inline" /></span>
                  </p>
                  <p className="text-slate-600 text-[11px]">
                    នៅជ្រុងខាងលើស្តាំនៃកម្មវិធី Google Chrome ឬ Samsung Internet
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 flex items-start gap-3">
                <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  2
                </div>
                <div className="space-y-1 text-xs">
                  <p className="font-bold text-slate-900">
                    ជ្រើសរើស <span className="inline-flex items-center px-1.5 py-0.5 bg-emerald-100 text-emerald-900 rounded font-bold">"Install app"</span> ឬ <span className="inline-flex items-center px-1.5 py-0.5 bg-slate-200 text-slate-900 rounded font-bold">"Add to Home screen" <Download className="w-3 h-3 ml-1 inline" /></span>
                  </p>
                  <p className="text-slate-600 text-[11px]">
                    ចុចបញ្ជាក់ "Install" ឬ "Add" ជាការស្រេច!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 3. Desktop / PC Guide */}
          {deviceType === 'desktop' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Monitor className="w-4 h-4 text-indigo-600" />
                  <span>របៀបដំឡើងលើកុំព្យូទ័រ (PC / Mac)៖</span>
                </span>
                <span className="text-[11px] text-slate-500 font-medium">Chrome / Edge</span>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-2.5 text-xs text-slate-700">
                <p className="leading-relaxed">
                  1. មើលលើរបារអាសយដ្ឋាន <strong className="text-slate-900">URL / Address Bar</strong> នៅខាងលើស្តាំ
                </p>
                <p className="leading-relaxed">
                  2. ចុចលើរូបតំណាង <span className="inline-flex items-center px-2 py-0.5 bg-blue-100 text-blue-900 rounded font-bold"><Download className="w-3 h-3 mr-1" /> Install App</span> ឬចុច Menu (⋮) &gt; <strong className="text-slate-900">"Save and Share" &gt; "Install page as app"</strong>
                </p>
                <p className="leading-relaxed">
                  3. ចុច <strong className="text-blue-700">"Install"</strong> ដើម្បីបើកកម្មវិធីក្នុងផ្ទាំង Desktop ឯករាជ្យ
                </p>
              </div>
            </div>
          )}

          {/* App Advantages Banner */}
          <div className="bg-gradient-to-r from-slate-50 to-blue-50/50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
            <h5 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>អត្ថប្រយោជន៍ពេលបន្ថែមទៅអេក្រង់ដើម (PWA Benefits)៖</span>
            </h5>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>បើកលឿនទាន់ចិត្ត 1-Tap</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>ពេញអេក្រង់ Fullscreen</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>មិនបាច់វាយ URL ឡើងវិញ</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>ស្កេន QR និងកត់ត្រាស្រួល</span>
              </div>
            </div>
          </div>

          {/* Quick Copy URL Action */}
          <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full sm:flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700">បានចម្លង Link រួចរាល់!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" />
                  <span>ចម្លងតំណភ្ជាប់ (Copy App URL)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto py-2.5 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              យល់ព្រម (Done)
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};

// ----------------------------------------------------
// FLOATING / TOP BANNER COMPONENT
// ----------------------------------------------------
interface AddToHomeScreenBannerProps {
  onOpenModal: () => void;
}

export const AddToHomeScreenBanner: React.FC<AddToHomeScreenBannerProps> = ({ onOpenModal }) => {
  const [isDismissed, setIsDismissed] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Check if already running in standalone PWA mode
      const isPWA = window.matchMedia('(display-mode: standalone)').matches || 
                    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      setIsStandalone(isPWA);

      // Check session dismissal
      const dismissed = sessionStorage.getItem('ams_pwa_banner_dismissed');
      if (dismissed === 'true') {
        setIsDismissed(true);
      }
    }
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('ams_pwa_banner_dismissed', 'true');
    }
  };

  if (isStandalone || isDismissed) return null;

  return (
    <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white px-3 sm:px-4 py-2.5 shadow-md flex items-center justify-between gap-3 text-xs relative z-30 animate-fadeIn no-print">
      <div 
        onClick={onOpenModal}
        className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1 group"
      >
        <div className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <Smartphone className="w-4 h-4 text-white" />
        </div>
        <div className="min-w-0">
          <p className="font-bold truncate flex items-center gap-1.5 text-xs">
            <span>បន្ថែមទៅអេក្រង់ដើមទូរស័ព្ទ (Add to Home Screen)</span>
            <span className="text-[10px] bg-white/20 text-white px-1.5 py-0.2 rounded-full hidden sm:inline">
              1-Tap
            </span>
          </p>
          <p className="text-[11px] text-blue-100/90 truncate hidden xs:block">
            ដំឡើងទុកលើអេក្រង់ដើម្បីកត់ត្រាវត្តមាន និងស្កេន QR កាន់តែលឿន
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenModal}
          className="px-3 py-1 bg-white hover:bg-blue-50 text-blue-800 rounded-lg text-xs font-bold shadow-xs active:scale-95 transition-all cursor-pointer whitespace-nowrap"
        >
          ដំឡើង (Install)
        </button>

        <button
          type="button"
          onClick={handleDismiss}
          className="p-1 rounded-md text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          title="បិទការជូនដំណឹង"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
