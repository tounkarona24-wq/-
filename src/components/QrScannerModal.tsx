import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { 
  Camera, 
  CameraOff, 
  SwitchCamera, 
  Upload, 
  X, 
  Keyboard, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2,
  HelpCircle,
  ScanLine
} from 'lucide-react';
import { StorageService } from '../utils/storage';
import { getCurrentTimeString, getTodayDateString, soundEffects } from '../utils/khmerDate';
import { Employee, AttendanceRecord, WorkplaceSettings } from '../types';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: WorkplaceSettings;
  onScanResult: (result: {
    success: boolean;
    type: 'CHECK_IN' | 'CHECK_OUT' | 'ALREADY_COMPLETED' | 'NOT_FOUND' | 'ERROR';
    message: string;
    employee?: Employee;
    record?: AttendanceRecord;
  }) => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  settings,
  onScanResult,
}) => {
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [manualId, setManualId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'camera' | 'upload' | 'manual'>('camera');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isStoppingRef = useRef(false);

  // Initialize and start scanner when opened in camera mode
  useEffect(() => {
    let mounted = true;

    const startCamera = async () => {
      if (!isOpen || activeTab !== 'camera') return;
      
      setCameraError(null);
      setIsScanning(false);

      // Clean up existing instance if any
      if (scannerRef.current) {
        try {
          if (scannerRef.current.isScanning) {
            await scannerRef.current.stop();
          }
        } catch {
          // ignore
        }
      }

      const scannerElementId = 'qr-reader-viewport';
      const el = document.getElementById(scannerElementId);
      if (!el) return;

      try {
        const html5QrCode = new Html5Qrcode(scannerElementId, {
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          verbose: false,
        });
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: facingMode },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
          },
          (decodedText) => {
            if (mounted) {
              handleQrDecoded(decodedText);
            }
          },
          () => {
            // scan failure callback, keep quiet to prevent log spam
          }
        );

        if (mounted) {
          setIsScanning(true);
        }
      } catch (err: unknown) {
        if (mounted) {
          const errorMsg = err instanceof Error ? err.message : String(err);
          setCameraError(
            `មិនអាចបើកកាមេរ៉ាបានទេ (${errorMsg})។ សូមអនុញ្ញាតសិទ្ធិប្រើប្រាស់ Camera ឬប្រើជម្រើសបញ្ចូល ID ដោយផ្ទាល់។`
          );
          setIsScanning(false);
        }
      }
    };

    if (isOpen && activeTab === 'camera') {
      // Short delay to ensure DOM element is mounted
      const timer = setTimeout(startCamera, 150);
      return () => {
        mounted = false;
        clearTimeout(timer);
        stopCamera();
      };
    } else {
      stopCamera();
    }

    return () => {
      mounted = false;
      stopCamera();
    };
  }, [isOpen, facingMode, activeTab]);

  const stopCamera = async () => {
    if (scannerRef.current && !isStoppingRef.current) {
      isStoppingRef.current = true;
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        await scannerRef.current.clear();
      } catch {
        // ignore
      } finally {
        isStoppingRef.current = false;
      }
    }
  };

  const handleQrDecoded = (decodedText: string) => {
    if (isProcessing) return;
    setIsProcessing(true);

    const currentTime = getCurrentTimeString();
    const today = getTodayDateString();
    const result = StorageService.processQrScan(decodedText, currentTime, today);

    // Audio Feedback
    if (settings.soundEnabled) {
      if (result.type === 'CHECK_IN') {
        soundEffects.playCheckInSound();
      } else if (result.type === 'CHECK_OUT') {
        soundEffects.playCheckOutSound();
      } else {
        soundEffects.playWarningSound();
      }
    }

    // Haptic vibration if supported
    if (settings.hapticEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(result.success ? [100, 50, 100] : [200]);
    }

    onScanResult(result);

    // Prevent immediate re-triggering for 1.5s
    setTimeout(() => {
      setIsProcessing(false);
    }, 1800);
  };

  // Switch between front/back camera
  const handleToggleCameraFacing = () => {
    setFacingMode(prev => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Handle Manual ID Input
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualId.trim()) return;
    handleQrDecoded(manualId.trim());
    setManualId('');
  };

  // Handle QR image file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const html5QrCode = new Html5Qrcode('qr-reader-viewport-file', {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false,
      });
      const decodedText = await html5QrCode.scanFile(file, true);
      handleQrDecoded(decodedText);
      await html5QrCode.clear();
    } catch {
      alert('មិនអាចអាន QR Code ពីរូបភាពនេះបានទេ។ សូមជ្រើសរើសរូបភាព QR ច្បាស់ល្អ។');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
              <ScanLine className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                ម៉ាស៊ីនស្កេន QR វត្តមាន
              </h3>
              <p className="text-[11px] text-slate-500">
                QR Attendance Scanner • Check In & Check Out
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher: Camera / Upload / Manual ID */}
        <div className="grid grid-cols-3 p-1.5 bg-slate-100 mx-4 mt-4 rounded-lg border border-slate-200 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('camera')}
            className={`py-2 rounded-md flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'camera'
                ? 'bg-blue-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>កាមេរ៉ា</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`py-2 rounded-md flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-blue-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>ផ្ទុករូប QR</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`py-2 rounded-md flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'manual'
                ? 'bg-blue-600 text-white shadow-sm font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>បញ្ចូល ID</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          
          {/* TAB 1: CAMERA SCANNER */}
          {activeTab === 'camera' && (
            <div className="space-y-4">
              <div className="relative w-full aspect-square max-h-[300px] sm:max-h-[340px] mx-auto bg-slate-950 rounded-xl overflow-hidden border-2 border-slate-800 flex items-center justify-center">
                
                {/* HTML5 QR Code Container */}
                <div id="qr-reader-viewport" className="w-full h-full object-cover" />

                {/* Laser animation and target box */}
                {isScanning && !cameraError && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-48 h-48 sm:w-56 sm:h-56 border-2 border-blue-400 rounded-xl relative shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                      {/* Corner Accents */}
                      <div className="absolute -top-1 -left-1 w-5 h-5 border-t-4 border-l-4 border-blue-400 rounded-tl" />
                      <div className="absolute -top-1 -right-1 w-5 h-5 border-t-4 border-r-4 border-blue-400 rounded-tr" />
                      <div className="absolute -bottom-1 -left-1 w-5 h-5 border-b-4 border-l-4 border-blue-400 rounded-bl" />
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 border-b-4 border-r-4 border-blue-400 rounded-br" />
                      
                      {/* Laser Line */}
                      <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_12px_#3b82f6] animate-scan-laser" />
                    </div>
                  </div>
                )}

                {/* Camera Switch Floating Button */}
                {isScanning && (
                  <button
                    type="button"
                    onClick={handleToggleCameraFacing}
                    title="ប្តូរកាមេរ៉ាមុខ/ក្រោយ"
                    className="absolute bottom-3 right-3 p-2.5 rounded-full bg-slate-900/90 hover:bg-slate-800 text-white border border-slate-700 shadow-lg cursor-pointer"
                  >
                    <SwitchCamera className="w-4 h-4" />
                  </button>
                )}

                {/* Camera Error / Fallback message */}
                {cameraError && (
                  <div className="absolute inset-0 bg-slate-950/95 p-6 flex flex-col items-center justify-center text-center text-rose-300">
                    <CameraOff className="w-12 h-12 text-rose-400 mb-3" />
                    <p className="text-xs font-medium leading-relaxed mb-4">{cameraError}</p>
                    <button
                      type="button"
                      onClick={() => setActiveTab('manual')}
                      className="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg text-xs"
                    >
                      ប្រើប្រាស់ការបញ្ចូល ID ដោយផ្ទាល់
                    </button>
                  </div>
                )}
              </div>

              <div className="text-center text-xs text-slate-500">
                <p>ដាក់ QR Code របស់បុគ្គលិកនៅចំកណ្ដាលប្រអប់ស្កេន</p>
                <p className="text-[11px] text-blue-600 font-medium mt-0.5">
                  • ស្កេនលើកទី១ = ចូលធ្វើការ (In) | ស្កេនលើកទី២ = ចេញពីធ្វើការ (Out)
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: UPLOAD QR IMAGE */}
          {activeTab === 'upload' && (
            <div className="space-y-4 text-center py-4">
              <div id="qr-reader-viewport-file" className="hidden" />
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-8 bg-slate-50 flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-blue-50/30"
              >
                <div className="w-16 h-16 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-3">
                  <Upload className="w-8 h-8" />
                </div>
                <h4 className="font-bold text-slate-900 text-sm mb-1">
                  ចុចទីនេះដើម្បីជ្រើសរើសរូបភាព QR Code
                </h4>
                <p className="text-xs text-slate-500 max-w-xs">
                  គាំទ្រទម្រង់រូបភាព PNG, JPG, JPEG ឬ Screen Capture
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
            </div>
          )}

          {/* TAB 3: MANUAL EMPLOYEE ID */}
          {activeTab === 'manual' && (
            <form onSubmit={handleManualSubmit} className="space-y-4 py-2">
              <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 text-xs text-slate-700">
                <p className="font-semibold text-blue-900 mb-1">
                  បញ្ចូលលេខសម្គាល់បុគ្គលិក (Employee ID)៖
                </p>
                <p className="text-[11px] text-blue-700">
                  ឧទាហរណ៍៖ <strong className="text-blue-950 font-mono">EMP-001</strong>, <strong className="text-blue-950 font-mono">EMP-002</strong> ជាដើម។
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  លេខសម្គាល់បុគ្គលិក (Employee ID)
                </label>
                <input
                  type="text"
                  value={manualId}
                  onChange={(e) => setManualId(e.target.value.toUpperCase())}
                  placeholder="EMP-001"
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-base font-mono font-bold text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  autoFocus
                />
              </div>

              {/* Demo quick selector chips */}
              <div>
                <span className="text-[11px] text-slate-500 block mb-1.5">ជ្រើសរើសរហ័ស (Quick Select Demo)៖</span>
                <div className="flex flex-wrap gap-1.5">
                  {['EMP-001', 'EMP-002', 'EMP-003', 'EMP-004', 'EMP-005', 'EMP-006', 'EMP-007', 'EMP-008'].map(id => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setManualId(id)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-blue-100 hover:text-blue-700 text-slate-700 text-xs font-mono font-semibold rounded-md border border-slate-200 transition-colors"
                    >
                      {id}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-sm shadow-sm active:scale-[0.99] transition-all cursor-pointer"
              >
                កត់ត្រាវត្តមានភ្លាមៗ (Record Attendance)
              </button>
            </form>
          )}

        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
          <span>ម៉ោងកំណត់វត្តមានទាន់ពេល៖ មុនឬត្រឹមម៉ោង {settings.workStartTime} ព្រឹក</span>
        </div>

      </div>
    </div>
  );
};
