import React, { useState, useEffect, useRef, useCallback } from 'react';
import QRCode from 'qrcode';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import confetti from 'canvas-confetti';
import {
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Download,
  Printer,
  Copy,
  Check,
  User,
  LogOut,
  Building2,
  Briefcase,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  History,
  IdCard,
  UserCheck,
  Navigation,
  RefreshCw,
  Edit3,
  Save,
  ChevronRight,
  HelpCircle,
  Timer,
  Camera,
  CameraOff,
  SwitchCamera,
  Upload,
  ScanLine,
  Scan,
  Maximize2,
  X,
  Zap,
  Info,
  Smartphone,
} from 'lucide-react';
import { Employee, WorkplaceSettings, AttendanceRecord, AttendanceStatus, LeaveRequest, LeaveType } from '../types';
import { StorageService } from '../utils/storage';
import { formatKhmerDate, getCurrentTimeString, getTodayDateString, evaluateCheckInStatus, calculateDurationString, soundEffects } from '../utils/khmerDate';

// Haversine distance calculator in meters
function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

interface EmployeePortalViewProps {
  employee: Employee;
  settings: WorkplaceSettings;
  onLogout: () => void;
  onSwitchToAdmin?: () => void;
  onEmployeeUpdated?: (updated: Employee) => void;
  onOpenAddToScreen?: () => void;
}

export const EmployeePortalView: React.FC<EmployeePortalViewProps> = ({
  employee,
  settings,
  onLogout,
  onSwitchToAdmin,
  onEmployeeUpdated,
  onOpenAddToScreen,
}) => {
  const [activePortalTab, setActivePortalTab] = useState<'checkin' | 'scan' | 'card' | 'history' | 'leave' | 'profile'>('checkin');
  const [currentTime, setCurrentTime] = useState<string>(getCurrentTimeString());
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [allMyRecords, setAllMyRecords] = useState<AttendanceRecord[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isCopiedId, setIsCopiedId] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [actionMessage, setActionMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [notes, setNotes] = useState<string>('');
  
  // Geolocation state
  const [currentCoords, setCurrentCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [distanceToOffice, setDistanceToOffice] = useState<number | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // QR Scanner State
  const [isCameraScanning, setIsCameraScanning] = useState<boolean>(false);
  const [cameraFacingMode, setCameraFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [qrScanMode, setQrScanMode] = useState<'camera' | 'upload' | 'manual'>('camera');
  const [manualCodeInput, setManualCodeInput] = useState<string>('');
  const [lastScanSuccess, setLastScanSuccess] = useState<{
    type: 'CHECK_IN' | 'CHECK_OUT';
    time: string;
    statusKhmer: string;
    message: string;
    duration?: string;
  } | null>(null);
  const scannerInstanceRef = useRef<Html5Qrcode | null>(null);
  const isStoppingCameraRef = useRef<boolean>(false);
  const qrImageFileInputRef = useRef<HTMLInputElement>(null);

  // Profile Edit State
  const [editPhone, setEditPhone] = useState<string>(employee.phone || '');
  const [editEmail, setEditEmail] = useState<string>(employee.email || '');
  const [editAvatar, setEditAvatar] = useState<string>(employee.avatarUrl || '');
  const [editPin, setEditPin] = useState<string>(employee.pinCode || '');
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);

  // Leave Request Form State
  const [leaveType, setLeaveType] = useState<LeaveType>('ច្បាប់ឈឺ (Sick Leave)');
  const [leaveStartDate, setLeaveStartDate] = useState<string>(getTodayDateString());
  const [leaveEndDate, setLeaveEndDate] = useState<string>(getTodayDateString());
  const [leaveReason, setLeaveReason] = useState<string>('');
  const [isSubmittingLeave, setIsSubmittingLeave] = useState<boolean>(false);
  const [leaveSuccessMsg, setLeaveSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const badgePrintRef = useRef<HTMLDivElement>(null);

  // Live Clock updater
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(getCurrentTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Load employee records & QR Code & Leave requests
  const loadEmployeeData = () => {
    const records = StorageService.getAttendanceRecords();
    const myRecs = records.filter(r => r.empId.toUpperCase() === employee.empId.toUpperCase());
    // Sort descending by date
    myRecs.sort((a, b) => b.date.localeCompare(a.date));
    setAllMyRecords(myRecs);

    const today = getTodayDateString();
    const rec = myRecs.find(r => r.date === today);
    setTodayRecord(rec || null);

    // Load leave requests
    const leaves = StorageService.getEmployeeLeaveRequests(employee.empId);
    setLeaveRequests(leaves);
  };

  useEffect(() => {
    loadEmployeeData();
  }, [employee.empId]);

  // Generate QR Code
  useEffect(() => {
    QRCode.toDataURL(employee.empId.toUpperCase(), {
      width: 300,
      margin: 1.5,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('QR code generation failed:', err));
  }, [employee.empId]);

  // Check Location on Mount / Refresh
  const checkCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('កម្មវិធីរុករករបស់អ្នកមិនគាំទ្រ GPS ទេ');
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCurrentCoords({ lat, lng });

        if (settings.officeLocation?.enabled) {
          const dist = calculateDistanceMeters(
            lat,
            lng,
            settings.officeLocation.latitude,
            settings.officeLocation.longitude
          );
          setDistanceToOffice(dist);
        }
      },
      (err) => {
        setIsLocating(false);
        console.warn('Geolocation error:', err.message);
        setLocationError('មិនអាចទាញយកទីតាំង GPS បានទេ');
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 10000 }
    );
  };

  useEffect(() => {
    if (settings.officeLocation?.enabled) {
      checkCurrentLocation();
    }
  }, [settings.officeLocation?.enabled]);

  // Camera Scanner Lifecycle
  const stopCameraScanner = useCallback(async () => {
    if (scannerInstanceRef.current && !isStoppingCameraRef.current) {
      isStoppingCameraRef.current = true;
      try {
        if (scannerInstanceRef.current.isScanning) {
          await scannerInstanceRef.current.stop();
        }
        await scannerInstanceRef.current.clear();
      } catch {
        // ignore cleanup error
      } finally {
        isStoppingCameraRef.current = false;
        setIsCameraScanning(false);
      }
    }
  }, []);

  const startCameraScanner = useCallback(async () => {
    if (activePortalTab !== 'scan' || qrScanMode !== 'camera') return;
    
    setCameraError(null);
    setIsCameraScanning(false);

    // Stop previous instance if any
    await stopCameraScanner();

    const viewportId = 'employee-portal-qr-viewport';
    const el = document.getElementById(viewportId);
    if (!el) return;

    try {
      const html5QrCode = new Html5Qrcode(viewportId, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false,
      });
      scannerInstanceRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: cameraFacingMode },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        (decodedText) => {
          handlePortalQrDecoded(decodedText);
        },
        () => {
          // ignore silent scanning frames
        }
      );

      setIsCameraScanning(true);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setCameraError(
        `មិនអាចបើកកាមេរ៉ាបានទេ (${errorMsg})។ សូមអនុញ្ញាតសិទ្ធិប្រើ Camera ឬប្រើជម្រើស Upload រូបភាព QR Code / បញ្ចូលកូដដោយផ្ទាល់។`
      );
      setIsCameraScanning(false);
    }
  }, [activePortalTab, qrScanMode, cameraFacingMode, stopCameraScanner]);

  // Decode QR code handler
  const handlePortalQrDecoded = (decodedText: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setActionMessage(null);

    try {
      let locationVerified = false;
      let distMeters: number | undefined = undefined;

      if (settings.officeLocation?.enabled) {
        if (!currentCoords) {
          if (distanceToOffice !== null && distanceToOffice > settings.officeLocation.radiusMeters) {
            if (settings.soundEnabled) soundEffects.playWarningSound();
            setActionMessage({
              text: `ទីតាំងរបស់អ្នកស្ថិតនៅក្រៅបរិវេណស្ថាប័ន (${distanceToOffice}m > ${settings.officeLocation.radiusMeters}m)!`,
              type: 'error',
            });
            setIsProcessing(false);
            return;
          }
        } else {
          const dist = calculateDistanceMeters(
            currentCoords.lat,
            currentCoords.lng,
            settings.officeLocation.latitude,
            settings.officeLocation.longitude
          );
          distMeters = dist;
          if (dist > settings.officeLocation.radiusMeters) {
            if (settings.soundEnabled) soundEffects.playWarningSound();
            setActionMessage({
              text: `ទីតាំងរបស់អ្នកនៅចម្ងាយ ${dist} ម៉ែត្រ ឆ្ងាយពីការិយាល័យ (កំណត់ត្រឹម ${settings.officeLocation.radiusMeters}m)!`,
              type: 'error',
            });
            setIsProcessing(false);
            return;
          }
          locationVerified = true;
        }
      }

      const curTime = getCurrentTimeString();
      const today = getTodayDateString();

      const result = StorageService.processQrScan(
        decodedText,
        curTime,
        today,
        currentCoords ? {
          lat: currentCoords.lat,
          lng: currentCoords.lng,
          distanceMeters: distMeters,
          verified: locationVerified,
        } : undefined,
        'SHARED_STATION_QR',
        employee.empId
      );

      if (result.success) {
        if (result.type === 'CHECK_IN') {
          if (settings.soundEnabled) soundEffects.playCheckInSound();
          try {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#10b981', '#2563eb', '#f59e0b'],
            });
          } catch {}
          const isLate = result.record?.status === 'LATE';
          setLastScanSuccess({
            type: 'CHECK_IN',
            time: curTime,
            statusKhmer: isLate ? 'មកយឺត (Late)' : 'ទាន់ពេល (On Time)',
            message: `បានស្កេន QR ចូលធ្វើការជោគជ័យនៅម៉ោង ${curTime}! (${isLate ? 'យឺតពេល' : 'ទាន់ពេលវេលា'})`,
          });
          setActionMessage({
            text: `🎉 បានស្កេន QR ចូលធ្វើការជោគជ័យនៅម៉ោង ${curTime}! (${isLate ? 'មកយឺត' : 'មកទាន់ពេល'})`,
            type: 'success',
          });
        } else if (result.type === 'CHECK_OUT') {
          if (settings.soundEnabled) soundEffects.playCheckOutSound();
          try {
            confetti({
              particleCount: 90,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#2563eb', '#10b981', '#8b5cf6'],
            });
          } catch {}
          const dur = result.record?.checkIn ? calculateDurationString(result.record.checkIn, curTime) : undefined;
          setLastScanSuccess({
            type: 'CHECK_OUT',
            time: curTime,
            statusKhmer: 'បានស្កេនចេញរួចរាល់',
            message: `បានស្កេន QR ចេញពីធ្វើការជោគជ័យនៅម៉ោង ${curTime}!`,
            duration: dur,
          });
          setActionMessage({
            text: `👋 បានស្កេន QR ចេញពីធ្វើការជោគជ័យនៅម៉ោង ${curTime}! (សរុប: ${dur || '-'})`,
            type: 'success',
          });
        }

        if (settings.hapticEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate([100, 50, 100]);
        }

        loadEmployeeData();
      } else {
        if (settings.soundEnabled) soundEffects.playWarningSound();
        if (settings.hapticEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(200);
        }
        setActionMessage({
          text: result.message,
          type: result.type === 'ALREADY_COMPLETED' ? 'info' : 'error',
        });
      }
    } catch (err: unknown) {
      if (settings.soundEnabled) soundEffects.playWarningSound();
      const msg = err instanceof Error ? err.message : 'មានបញ្ហាក្នុងការស្កេន QR';
      setActionMessage({ text: msg, type: 'error' });
    } finally {
      setTimeout(() => {
        setIsProcessing(false);
      }, 1500);
    }
  };

  // Trigger camera start on tab change
  useEffect(() => {
    let mounted = true;
    if (activePortalTab === 'scan' && qrScanMode === 'camera') {
      const timer = setTimeout(() => {
        if (mounted) {
          startCameraScanner();
        }
      }, 200);
      return () => {
        mounted = false;
        clearTimeout(timer);
        stopCameraScanner();
      };
    } else {
      stopCameraScanner();
    }
  }, [activePortalTab, qrScanMode, cameraFacingMode, startCameraScanner, stopCameraScanner]);

  // Flip Front / Back Camera
  const toggleCameraFacing = () => {
    setCameraFacingMode(prev => (prev === 'environment' ? 'user' : 'environment'));
  };

  // Handle QR image file upload
  const handleUploadQrFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      const html5QrCode = new Html5Qrcode('employee-portal-file-sandbox', {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false,
      });
      const decodedText = await html5QrCode.scanFile(file, true);
      handlePortalQrDecoded(decodedText);
      await html5QrCode.clear();
    } catch {
      setActionMessage({
        text: 'មិនអាចអាន QR Code ពីរូបភាពនេះបានទេ។ សូមជ្រើសរើសរូបភាព QR Code ច្បាស់ល្អ។',
        type: 'error',
      });
      setIsProcessing(false);
    }
  };

  // Handle Manual Code Submission
  const handleManualCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCodeInput.trim()) return;
    handlePortalQrDecoded(manualCodeInput.trim());
    setManualCodeInput('');
  };

  // 1-Tap Check-In Handler
  const handleCheckIn = () => {
    setIsProcessing(true);
    setActionMessage(null);

    try {
      // Geofence validation if enabled
      let locationVerified = false;
      let distMeters = undefined;

      if (settings.officeLocation?.enabled) {
        if (!currentCoords) {
          // Attempt rapid location fetch or proceed if allowed
          if (distanceToOffice !== null && distanceToOffice > settings.officeLocation.radiusMeters) {
            if (settings.soundEnabled) soundEffects.playWarningSound();
            setActionMessage({
              text: `ទីតាំងរបស់អ្នកស្ថិតនៅក្រៅបរិវេណស្ថាប័ន (${distanceToOffice}m > ${settings.officeLocation.radiusMeters}m)!`,
              type: 'error',
            });
            setIsProcessing(false);
            return;
          }
        } else {
          const dist = calculateDistanceMeters(
            currentCoords.lat,
            currentCoords.lng,
            settings.officeLocation.latitude,
            settings.officeLocation.longitude
          );
          distMeters = dist;
          if (dist > settings.officeLocation.radiusMeters) {
            if (settings.soundEnabled) soundEffects.playWarningSound();
            setActionMessage({
              text: `ទីតាំងរបស់អ្នកនៅចម្ងាយ ${dist} ម៉ែត្រ ឆ្ងាយពីការិយាល័យ (កំណត់ត្រឹម ${settings.officeLocation.radiusMeters}m)!`,
              type: 'error',
            });
            setIsProcessing(false);
            return;
          }
          locationVerified = true;
        }
      }

      const result = StorageService.recordCheckIn(
        employee.empId,
        'MANUAL',
        notes.trim() || undefined,
        currentCoords ? {
          lat: currentCoords.lat,
          lng: currentCoords.lng,
          distanceMeters: distMeters,
          verified: locationVerified,
        } : undefined
      );

      if (result.success) {
        if (settings.soundEnabled) soundEffects.playCheckInSound();
        if (settings.hapticEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(100);
        }

        try {
          confetti({
            particleCount: 70,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#10b981', '#2563eb', '#f59e0b'],
          });
        } catch {}

        setActionMessage({
          text: `ស្កេនចូលជោគជ័យនៅម៉ោង ${result.record?.checkIn}! (${result.status === 'LATE' ? 'មកយឺត' : 'មកទាន់ពេល'})`,
          type: 'success',
        });
        setNotes('');
        loadEmployeeData();
      } else {
        if (settings.soundEnabled) soundEffects.playWarningSound();
        setActionMessage({ text: result.message, type: 'error' });
      }
    } catch (err: any) {
      if (settings.soundEnabled) soundEffects.playWarningSound();
      setActionMessage({ text: err.message || 'មានបញ្ហាក្នុងការស្កេនចូល', type: 'error' });
    } finally {
      setIsProcessing(false);
    }
  };

  // 1-Tap Check-Out Handler
  const handleCheckOut = () => {
    setIsProcessing(true);
    setActionMessage(null);

    try {
      const result = StorageService.recordCheckOut(employee.empId, notes.trim() || undefined);

      if (result.success) {
        if (settings.soundEnabled) soundEffects.playCheckOutSound();
        if (settings.hapticEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(150);
        }

        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#2563eb', '#10b981', '#8b5cf6'],
          });
        } catch {}

        setActionMessage({
          text: `ស្កេនចេញជោគជ័យនៅម៉ោង ${result.record?.checkOut}! សូមអរគុណសម្រាប់ការបំពេញការងារថ្ងៃនេះ។`,
          type: 'success',
        });
        setNotes('');
        loadEmployeeData();
      } else {
        if (settings.soundEnabled) soundEffects.playWarningSound();
        setActionMessage({ text: result.message, type: 'error' });
      }
    } catch (err: any) {
      if (settings.soundEnabled) soundEffects.playWarningSound();
      setActionMessage({ text: err.message || 'មានបញ្ហាក្នុងការស្កេនចេញ', type: 'error' });
    } finally {
      setIsProcessing(false);
    }
  };

  // Copy Employee ID
  const handleCopyId = () => {
    navigator.clipboard.writeText(employee.empId);
    setIsCopiedId(true);
    setTimeout(() => setIsCopiedId(false), 2000);
  };

  // Download QR Code image
  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `QR_${employee.empId}_${employee.name}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Print Badge
  const handlePrintBadge = () => {
    window.print();
  };

  // Photo Upload Handler for Profile
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        setActionMessage({ text: 'ទំហំរូបថតត្រូវតែតូចជាង 3MB', type: 'error' });
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setEditAvatar(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Save Profile Changes
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileSuccessMsg(null);

    try {
      const updated = StorageService.updateEmployee(employee.empId, {
        phone: editPhone.trim() || undefined,
        email: editEmail.trim() || undefined,
        avatarUrl: editAvatar || employee.avatarUrl,
        pinCode: editPin.trim() || undefined,
      });

      if (updated) {
        if (onEmployeeUpdated) {
          onEmployeeUpdated(updated);
        }
        setProfileSuccessMsg('បានកែប្រែព័ត៌មានផ្ទាល់ខ្លួន និងលេខកូដសម្ងាត់ដោយជោគជ័យ!');
        setTimeout(() => setProfileSuccessMsg(null), 3000);
      }
    } catch (err: any) {
      setActionMessage({ text: err.message || 'មិនអាចរក្សាទុកព័ត៌មានបានទេ', type: 'error' });
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Submit Leave Request
  const handleSubmitLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveReason.trim()) {
      setActionMessage({ text: 'សូមបញ្ចូលមូលហេតុនៃការស្នើសុំច្បាប់!', type: 'error' });
      return;
    }
    setIsSubmittingLeave(true);
    setLeaveSuccessMsg(null);

    try {
      StorageService.createLeaveRequest({
        empId: employee.empId,
        employeeName: employee.name,
        department: employee.department,
        leaveType,
        startDate: leaveStartDate,
        endDate: leaveEndDate,
        reason: leaveReason.trim(),
      });

      setLeaveSuccessMsg('ពាក្យស្នើសុំច្បាប់របស់អ្នកត្រូវបានផ្ញើជូនរដ្ឋបាល/Admin រួចរាល់ហើយ!');
      setLeaveReason('');
      loadEmployeeData();
      setTimeout(() => setLeaveSuccessMsg(null), 4000);
    } catch (err: any) {
      setActionMessage({ text: err.message || 'មិនអាចផ្ញើពាក្យស្នើសុំបានទេ', type: 'error' });
    } finally {
      setIsSubmittingLeave(false);
    }
  };

  // Calculate Personal Stats
  const totalDays = allMyRecords.length;
  const presentDays = allMyRecords.filter(r => r.status === 'PRESENT').length;
  const lateDays = allMyRecords.filter(r => r.status === 'LATE').length;
  const onTimePercentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100;
  const totalMinutesWorked = allMyRecords.reduce((acc, r) => acc + (r.workDurationMinutes || 0), 0);
  const totalHoursWorked = (totalMinutesWorked / 60).toFixed(1);

  // Status for today
  const isCheckedIn = !!todayRecord?.checkIn;
  const isCheckedOut = !!todayRecord?.checkOut;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16">
      
      {/* Top Employee Header & Brand Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          
          {/* Logo & Company info */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900 text-sm sm:text-base leading-tight">
                  {settings.companyName}
                </span>
                <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  បុគ្គលិក (Employee)
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                ផ្ទាំងស្វ័យសេវាបុគ្គលិក • Employee Self-Service Portal
              </p>
            </div>
          </div>

          {/* Top Actions */}
          <div className="flex items-center gap-2">
            {onOpenAddToScreen && (
              <button
                type="button"
                onClick={onOpenAddToScreen}
                className="text-xs font-bold text-blue-700 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-xl border border-blue-200 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95"
                title="បន្ថែមទៅអេក្រង់ដើមទូរស័ព្ទ (Add to Home Screen)"
              >
                <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden sm:inline">បន្ថែមលើអេក្រង់</span>
              </button>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3.5 py-2 rounded-xl border border-rose-200 transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>ចាកចេញ (Logout)</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        
        {/* Welcome Card & Live Clock */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 rounded-3xl p-5 sm:p-7 text-white shadow-xl shadow-blue-900/10 relative overflow-hidden">
          
          {/* Subtle Background Art */}
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-white/10 to-transparent pointer-events-none" />
          <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            
            {/* Employee Profile Snippet */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={employee.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt={employee.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white/80 shadow-lg ring-4 ring-white/10"
                />
                <span className="absolute -bottom-1 -right-1 p-1 bg-emerald-500 text-white rounded-full ring-2 ring-blue-700 shadow-xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    {employee.name}
                  </h1>
                  <span className="bg-white/20 text-white text-xs font-mono font-bold px-2 py-0.5 rounded-md border border-white/20 backdrop-blur-xs">
                    {employee.empId}
                  </span>
                </div>

                <p className="text-blue-100 text-xs sm:text-sm font-medium flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 opacity-80" />
                  <span>{employee.position}</span>
                  <span className="opacity-60">•</span>
                  <span>{employee.department}</span>
                </p>

                {/* Today's Status Pill */}
                <div className="pt-1 flex items-center gap-2">
                  {isCheckedOut ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-100 border border-indigo-400/30 text-xs font-semibold backdrop-blur-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-indigo-300" />
                      <span>បានស្កេនចេញម៉ោង {todayRecord?.checkOut}</span>
                    </span>
                  ) : isCheckedIn ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/30 text-emerald-100 border border-emerald-400/30 text-xs font-semibold backdrop-blur-xs">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>មានវត្តមានម៉ោង {todayRecord?.checkIn} ({todayRecord?.status === 'LATE' ? 'មកយឺត' : 'ទាន់ពេល'})</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/30 text-amber-100 border border-amber-400/30 text-xs font-semibold backdrop-blur-xs">
                      <Clock className="w-3.5 h-3.5 text-amber-300" />
                      <span>មិនទាន់ស្កេនចូលថ្ងៃនេះនៅឡើយ</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Live Clock & Calendar */}
            <div className="bg-black/20 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex flex-col items-start md:items-end justify-center shrink-0">
              <div className="flex items-center gap-2 text-blue-200 text-xs font-medium">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formatKhmerDate(getTodayDateString())}</span>
              </div>
              <div className="text-2xl sm:text-3xl font-mono font-bold text-white tracking-wider mt-0.5">
                {currentTime}
              </div>
              <div className="text-[11px] text-blue-200/80 mt-0.5">
                ម៉ោងចូលធ្វើការ: <span className="font-semibold text-white">{settings.workStartTime}</span> • ចេញ: <span className="font-semibold text-white">{settings.workEndTime}</span>
              </div>
            </div>

          </div>
        </div>

        {/* Action Message Alert if any */}
        {actionMessage && (
          <div className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-sm animate-fadeIn ${
            actionMessage.type === 'success' 
              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
              : actionMessage.type === 'error'
              ? 'bg-rose-50 text-rose-900 border-rose-200'
              : 'bg-blue-50 text-blue-900 border-blue-200'
          }`}>
            <div className="flex items-center gap-2.5">
              {actionMessage.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <span className="font-semibold">{actionMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionMessage(null)}
              className="text-xs font-bold px-2 py-1 rounded-md hover:bg-black/5 cursor-pointer"
            >
              យល់ព្រម
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 gap-2 sm:gap-4 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActivePortalTab('checkin')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activePortalTab === 'checkin'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>កត់ត្រាវត្តមាន (Check In/Out)</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePortalTab('scan')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activePortalTab === 'scan'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>ស្កេន QR វត្តមាន (QR Scanner)</span>
            <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-1.5 py-0.2 rounded-full border border-blue-200">
              Camera
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActivePortalTab('card')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activePortalTab === 'card'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <IdCard className="w-4 h-4" />
            <span>កាតសម្គាល់ & QR Code</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePortalTab('history')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activePortalTab === 'history'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <History className="w-4 h-4" />
            <span>ប្រវត្តិវត្តមាន ({allMyRecords.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePortalTab('leave')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activePortalTab === 'leave'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>ស្នើសុំច្បាប់ ({leaveRequests.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePortalTab('profile')}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activePortalTab === 'profile'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4" />
            <span>ព័ត៌មាន & សុវត្ថិភាព (Profile)</span>
          </button>
        </div>

        {/* ---------------------------------------------------- */}
        {/* TAB 1: 1-TAP CHECK-IN & CHECK-OUT ACTION STATION */}
        {/* ---------------------------------------------------- */}
        {activePortalTab === 'checkin' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start animate-fadeIn">
            
            {/* Left: 1-Tap Check In / Out Buttons */}
            <div className="md:col-span-7 space-y-6">
              
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      កត់ត្រាវត្តមានផ្ទាល់ខ្លួន (Self Check-In / Out)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      ចុចប៊ូតុងខាងក្រោមដើម្បីកត់ត្រាម៉ោងចូល ឬចេញពីការងារ
                    </p>
                  </div>
                  
                  {/* GPS Distance Badge */}
                  {settings.officeLocation?.enabled && (
                    <button
                      type="button"
                      onClick={checkCurrentLocation}
                      disabled={isLocating}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                        distanceToOffice !== null && distanceToOffice <= settings.officeLocation.radiusMeters
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      <MapPin className={`w-3.5 h-3.5 ${isLocating ? 'animate-bounce' : ''}`} />
                      <span>
                        {isLocating 
                          ? 'កំពុងរកទីតាំង...' 
                          : distanceToOffice !== null 
                          ? `${distanceToOffice}m ពីការិយាល័យ` 
                          : 'ផ្ទៀងផ្ទាត់ GPS'}
                      </span>
                    </button>
                  )}
                </div>

                {/* QR Scanner Quick Launch Banner */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-blue-500/20">
                      <Camera className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <span>ស្កេន QR តាម Camera ទូរស័ព្ទ/កុំព្យូទ័រ</span>
                        <span className="text-[10px] bg-blue-600 text-white px-1.5 py-0.2 rounded-full font-bold">ថ្មី</span>
                      </h3>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        ស្កេន QR Code នៅលើផ្ទាំង Kiosk ឬ Poster នៅមាត់ទ្វារស្ថាប័នដើម្បីកត់ត្រាវត្តមានភ្លាមៗ
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePortalTab('scan')}
                    className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer whitespace-nowrap"
                  >
                    <ScanLine className="w-4 h-4" />
                    <span>បើកកាមេរ៉ាស្កេន QR</span>
                  </button>
                </div>

                {/* Main Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Check-In Button */}
                  <button
                    type="button"
                    onClick={handleCheckIn}
                    disabled={isProcessing || isCheckedIn}
                    className={`py-5 px-6 rounded-2xl font-bold text-sm sm:text-base flex flex-col items-center justify-center gap-2 border-2 transition-all shadow-md ${
                      isCheckedIn
                        ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-80'
                        : 'bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white hover:shadow-lg hover:shadow-emerald-600/20 active:scale-98 cursor-pointer'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                      <UserCheck className="w-6 h-6" />
                    </div>
                    <div className="text-center">
                      <span className="block text-base sm:text-lg">
                        {isCheckedIn ? '✓ បានស្កេនចូលរួច' : 'ស្កេនចូលធ្វើការ'}
                      </span>
                      <span className="text-xs font-normal opacity-90 block mt-0.5">
                        {isCheckedIn ? `នៅម៉ោង ${todayRecord?.checkIn}` : '1-Tap Check-In'}
                      </span>
                    </div>
                  </button>

                  {/* Check-Out Button */}
                  <button
                    type="button"
                    onClick={handleCheckOut}
                    disabled={isProcessing || !isCheckedIn || isCheckedOut}
                    className={`py-5 px-6 rounded-2xl font-bold text-sm sm:text-base flex flex-col items-center justify-center gap-2 border-2 transition-all shadow-md ${
                      !isCheckedIn || isCheckedOut
                        ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-80'
                        : 'bg-blue-600 hover:bg-blue-700 border-blue-700 text-white hover:shadow-lg hover:shadow-blue-600/20 active:scale-98 cursor-pointer'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div className="text-center">
                      <span className="block text-base sm:text-lg">
                        {isCheckedOut ? '✓ បានស្កេនចេញរួច' : 'ស្កេនចេញទៅផ្ទះ'}
                      </span>
                      <span className="text-xs font-normal opacity-90 block mt-0.5">
                        {isCheckedOut ? `នៅម៉ោង ${todayRecord?.checkOut}` : '1-Tap Check-Out'}
                      </span>
                    </div>
                  </button>

                </div>

                {/* Optional Note Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    កំណត់សម្គាល់បន្ថែម (Optional Note / ហេតុផល / ធ្វើការបន្ថែមម៉ោង):
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="ឧ. ធ្វើការថែមម៉ោង, ស្ទះចរាចរណ៍, ជួបអតិថិជនក្រៅ..."
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                  />
                </div>

                {/* Geofence notice if active */}
                {settings.officeLocation?.enabled && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-slate-600">
                    <Navigation className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-800">
                        ការផ្ទៀងផ្ទាត់ទីតាំង GPS:
                      </span>{' '}
                      ប្រព័ន្ធតម្រូវឱ្យស្កេននៅក្នុងបរិវេណ {settings.officeLocation.name || 'ការិយាល័យ'} (ចម្ងាយកំណត់ {settings.officeLocation.radiusMeters} ម៉ែត្រ)។
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* Right: Today's Status Details & Summary Cards */}
            <div className="md:col-span-5 space-y-6">
              
              {/* Today's Detail Card */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Timer className="w-4 h-4 text-blue-600" />
                  <span>ទិន្នន័យវត្តមានថ្ងៃនេះ ({formatKhmerDate(getTodayDateString())})</span>
                </h3>

                <div className="space-y-3">
                  
                  {/* Check In Row */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                        ចូល
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-slate-900">ម៉ោងស្កេនចូល</span>
                        <span className="text-[11px] text-slate-500 font-mono">
                          {todayRecord?.checkIn || 'មិនទាន់ស្កេន'}
                        </span>
                      </div>
                    </div>
                    {todayRecord?.status && (
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${
                        todayRecord.status === 'PRESENT'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {todayRecord.status === 'PRESENT' ? 'មកទាន់ពេល' : 'មកយឺត'}
                      </span>
                    )}
                  </div>

                  {/* Check Out Row */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                        ចេញ
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-slate-900">ម៉ោងស្កេនចេញ</span>
                        <span className="text-[11px] text-slate-500 font-mono">
                          {todayRecord?.checkOut || 'មិនទាន់ស្កេនចេញ'}
                        </span>
                      </div>
                    </div>
                    {todayRecord?.checkIn && todayRecord?.checkOut ? (
                      <span className="text-xs font-semibold text-slate-700 bg-slate-200 px-2 py-0.5 rounded-md">
                        {calculateDurationString(todayRecord.checkIn, todayRecord.checkOut)}
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400 font-medium">
                        {todayRecord?.checkIn ? 'កំពុងបំពេញការងារ' : '-'}
                      </span>
                    )}
                  </div>

                  {todayRecord?.notes && (
                    <div className="p-3 bg-amber-50/60 border border-amber-200/60 rounded-xl text-xs text-amber-900">
                      <span className="font-bold">សម្គាល់:</span> {todayRecord.notes}
                    </div>
                  )}

                </div>
              </div>

              {/* Monthly Overview Mini Card */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>ស្ថិតិវត្តមានសរុបផ្ទាល់ខ្លួន</span>
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-2xl text-center">
                    <span className="text-xl font-bold text-blue-700 block font-mono">{totalDays}</span>
                    <span className="text-[11px] text-slate-600 font-medium">ថ្ងៃបំពេញការងារ</span>
                  </div>
                  <div className="p-3 bg-emerald-50/60 border border-emerald-100 rounded-2xl text-center">
                    <span className="text-xl font-bold text-emerald-700 block font-mono">{onTimePercentage}%</span>
                    <span className="text-[11px] text-slate-600 font-medium">អត្រាទាន់ពេល</span>
                  </div>
                  <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-2xl text-center">
                    <span className="text-xl font-bold text-amber-700 block font-mono">{lateDays}</span>
                    <span className="text-[11px] text-slate-600 font-medium">ថ្ងៃមកយឺត</span>
                  </div>
                  <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-2xl text-center">
                    <span className="text-xl font-bold text-indigo-700 block font-mono">{totalHoursWorked}h</span>
                    <span className="text-[11px] text-slate-600 font-medium">ម៉ោងសរុប</span>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TAB 1.5: QR SCANNER (CAMERA / UPLOAD / MANUAL) */}
        {/* ---------------------------------------------------- */}
        {activePortalTab === 'scan' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            
            {/* Hidden Sandbox for image decoding */}
            <div id="employee-portal-file-sandbox" className="hidden" />
            <input
              type="file"
              ref={qrImageFileInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleUploadQrFile}
            />

            {/* Scanner Card */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-xs space-y-6">
              
              {/* Header & Mode Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Camera className="w-5 h-5 text-blue-600" />
                    <span>ម៉ាស៊ីនស្កេន QR វត្តមាន (Attendance QR Scanner)</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    ស្កេន QR Code នៅលើផ្ទាំង Kiosk ឬ Poster នៅមាត់ទ្វារស្ថាប័នដើម្បីកត់ត្រាវត្តមានភ្លាមៗ
                  </p>
                </div>

                {/* Sub-mode switcher */}
                <div className="flex items-center p-1 bg-slate-100 rounded-2xl border border-slate-200/80 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setQrScanMode('camera')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      qrScanMode === 'camera'
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>កាមេរ៉ា</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setQrScanMode('upload');
                      qrImageFileInputRef.current?.click();
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      qrScanMode === 'upload'
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>រូបថត</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setQrScanMode('manual')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                      qrScanMode === 'manual'
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>បញ្ចូលកូដ</span>
                  </button>
                </div>
              </div>

              {/* Main Scanner Body */}
              <div className="flex flex-col items-center">
                
                {/* 1. Camera Scanning Mode */}
                {qrScanMode === 'camera' && (
                  <div className="w-full max-w-md flex flex-col items-center space-y-4">
                    
                    {/* Viewport container */}
                    <div className="relative w-full aspect-square max-w-[340px] bg-slate-950 rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-800 flex items-center justify-center">
                      
                      {/* html5-qrcode mount target */}
                      <div
                        id="employee-portal-qr-viewport"
                        className="w-full h-full object-cover"
                      />

                      {/* Optical Finder Brackets & Animated Laser overlay */}
                      {isCameraScanning && (
                        <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-8">
                          <div className="relative w-48 h-48 sm:w-56 sm:h-56">
                            {/* 4 Glowing Corner Brackets */}
                            <span className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-blue-400 rounded-tl-xl shadow-xs" />
                            <span className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-blue-400 rounded-tr-xl shadow-xs" />
                            <span className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-blue-400 rounded-bl-xl shadow-xs" />
                            <span className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-blue-400 rounded-br-xl shadow-xs" />
                            
                            {/* Scanning horizontal line */}
                            <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-lg shadow-blue-500/80 animate-bounce top-1/2 -translate-y-1/2" />
                          </div>

                          <span className="mt-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-[11px] font-semibold text-white/90 border border-white/20">
                            កំពុងស្កេនរកកូដ QR...
                          </span>
                        </div>
                      )}

                      {/* Fallback / Error State */}
                      {!isCameraScanning && (
                        <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center p-6 text-center text-white space-y-4">
                          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-blue-400">
                            <CameraOff className="w-7 h-7" />
                          </div>
                          <div className="space-y-1 max-w-xs">
                            <h4 className="text-sm font-bold">
                              {cameraError ? 'មិនអាចបើកកាមេរ៉ាបានទេ' : 'កំពុងចាប់ផ្តើមកាមេរ៉ា...'}
                            </h4>
                            <p className="text-xs text-slate-400">
                              {cameraError || 'សូមរង់ចាំបន្តិច ឬអនុញ្ញាតសិទ្ធិប្រើប្រាស់កាមេរ៉ាលើ Browser របស់អ្នក'}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={startCameraScanner}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer active:scale-98 transition-all"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>ព្យាយាមម្តងទៀត</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => qrImageFileInputRef.current?.click()}
                              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>ជ្រើសរូបថត</span>
                            </button>
                          </div>
                        </div>
                      )}

                    </div>

                    {/* Camera Control Toolbar */}
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={toggleCameraFacing}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                      >
                        <SwitchCamera className="w-4 h-4 text-blue-600" />
                        <span>ត្រឡប់កាមេរ៉ា ({cameraFacingMode === 'environment' ? 'ក្រោយ (Back)' : 'មុខ (Front)'})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => qrImageFileInputRef.current?.click()}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                      >
                        <Upload className="w-4 h-4 text-emerald-600" />
                        <span>Upload រូបថត QR</span>
                      </button>
                    </div>

                  </div>
                )}

                {/* 2. Upload Image Mode */}
                {qrScanMode === 'upload' && (
                  <div className="w-full max-w-md py-6 flex flex-col items-center space-y-4">
                    <div
                      onClick={() => qrImageFileInputRef.current?.click()}
                      className="w-full border-2 border-dashed border-blue-300 hover:border-blue-500 bg-blue-50/50 hover:bg-blue-50 rounded-3xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all space-y-3"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <Upload className="w-7 h-7" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          ជ្រើសរើសរូបថត QR Code (Upload Image)
                        </h4>
                        <p className="text-xs text-slate-500 mt-1">
                          ចុចទីនេះដើម្បីជ្រើសរើសរូបភាព Screenshot ឬរូបថត QR Code ពីទូរស័ព្ទរបស់អ្នក
                        </p>
                      </div>
                      <span className="px-4 py-1.5 bg-white border border-blue-200 text-blue-700 rounded-xl text-xs font-bold shadow-2xs">
                        ជ្រើសរូបភាព
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setQrScanMode('camera')}
                      className="text-xs text-blue-600 font-bold hover:underline cursor-pointer"
                    >
                      ← ត្រឡប់ទៅប្រើកាមេរ៉ាស្កេនផ្ទាល់
                    </button>
                  </div>
                )}

                {/* 3. Manual Input Mode */}
                {qrScanMode === 'manual' && (
                  <form onSubmit={handleManualCodeSubmit} className="w-full max-w-md py-4 space-y-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3">
                      <label className="block text-xs font-bold text-slate-700">
                        បញ្ចូលកូដសម្គាល់ QR ឬ URL ស្ថានីយ៍:
                      </label>
                      <input
                        type="text"
                        value={manualCodeInput}
                        onChange={(e) => setManualCodeInput(e.target.value)}
                        placeholder={`ឧ. ${employee.empId} ឬ https://app.com/?action=self-checkin`}
                        className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-slate-900"
                        autoFocus
                      />
                      <button
                        type="submit"
                        disabled={!manualCodeInput.trim() || isProcessing}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                      >
                        {isProcessing ? 'កំពុងដំណើរការ...' : 'ផ្ទៀងផ្ទាត់ និងកត់ត្រាវត្តមាន'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setQrScanMode('camera')}
                      className="text-xs text-blue-600 font-bold hover:underline cursor-pointer block mx-auto text-center"
                    >
                      ← ត្រឡប់ទៅប្រើកាមេរ៉ាស្កេនផ្ទាល់
                    </button>
                  </form>
                )}

                {/* GPS Validation Indicator Badge */}
                {settings.officeLocation?.enabled && (
                  <div className="mt-5 w-full max-w-md p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <MapPin className={`w-4 h-4 ${
                        distanceToOffice !== null && distanceToOffice <= settings.officeLocation.radiusMeters
                          ? 'text-emerald-600'
                          : 'text-amber-600'
                      }`} />
                      <div>
                        <span className="font-bold text-slate-900">ទីតាំង GPS: </span>
                        <span>
                          {isLocating 
                            ? 'កំពុងកំណត់ទីតាំង...'
                            : distanceToOffice !== null 
                            ? `នៅចម្ងាយ ${distanceToOffice}m ពី ${settings.officeLocation.name || 'ការិយាល័យ'}`
                            : 'មិនទាន់កំណត់'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={checkCurrentLocation}
                      disabled={isLocating}
                      className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-lg font-bold text-[11px] cursor-pointer"
                    >
                      {isLocating ? 'កំពុងរក...' : 'ផ្ទៀងផ្ទាត់ឡើងវិញ'}
                    </button>
                  </div>
                )}

                {/* Last Scan Result Card */}
                {lastScanSuccess && (
                  <div className="mt-5 w-full max-w-md bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-3xl p-5 shadow-md space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>{lastScanSuccess.type === 'CHECK_IN' ? 'ស្កេនចូលជោគជ័យ' : 'ស្កេនចេញជោគជ័យ'}</span>
                      </span>
                      <span className="text-xs font-mono font-bold text-emerald-800">
                        {lastScanSuccess.time}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-emerald-950">
                        {lastScanSuccess.message}
                      </h4>
                      {lastScanSuccess.duration && (
                        <p className="text-xs text-emerald-700 font-semibold">
                          ម៉ោងធ្វើការសរុប: {lastScanSuccess.duration}
                        </p>
                      )}
                    </div>
                  </div>
                )}

              </div>

              {/* Instructions & Help */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-2.5 text-xs text-slate-600">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs sm:text-sm">
                  <Info className="w-4 h-4 text-blue-600" />
                  <span>របៀបប្រើប្រាស់ការស្កេន QR (How it works):</span>
                </h4>
                <ul className="space-y-1.5 list-disc list-inside text-slate-600 pl-1 leading-relaxed">
                  <li>
                    <strong className="text-slate-800">ស្កេន QR របស់ស្ថានីយ៍ (Station Kiosk QR):</strong> តម្រង់កាមេរ៉ាទៅកាន់ផ្ទាំងអេក្រង់ Kiosk វត្តមាន ឬផ្ទាំង Poster QR នៅមាត់ទ្វារស្ថាប័នដើម្បីកត់ត្រាវត្តមានភ្លាមៗ។
                  </li>
                  <li>
                    <strong className="text-slate-800">ស្កេនកាតសម្គាល់បុគ្គលិក:</strong> អ្នកក៏អាចស្កេនកាតសម្គាល់បុគ្គលិក (ID Badge QR) ដើម្បីកត់ត្រាវត្តមានបានដូចគ្នា។
                  </li>
                  <li>
                    <strong className="text-slate-800">សុវត្ថិភាពទីតាំង GPS:</strong> ប្រសិនបើស្ថាប័នបើក Geofence ទីតាំងរបស់អ្នកត្រូវតែស្ថិតនៅក្នុងរង្វង់ការិយាល័យ ទើបការស្កេនមានសុពលភាព។
                  </li>
                </ul>
              </div>

            </div>

          </div>
        )}
        {activePortalTab === 'card' && (
          <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
            
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col items-center text-center space-y-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  ប័ណ្ណសម្គាល់ឌីជីថល & QR Code ផ្ទាល់ខ្លួន
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  អ្នកអាចបង្ហាញកូដ QR នេះទៅកាន់កាមេរ៉ាស្កេនរបស់ស្ថាប័ន ឬទាញយកទុកក្នុងទូរស័ព្ទ
                </p>
              </div>

              {/* Printable Digital Card */}
              <div
                ref={badgePrintRef}
                className="w-full max-w-sm bg-white border-2 border-slate-300 rounded-3xl p-6 shadow-xl space-y-5 text-center relative overflow-hidden ring-1 ring-slate-100"
              >
                {/* Top Accent Gradient Bar */}
                <div className="absolute top-0 left-0 right-0 h-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700" />

                {/* Company Header */}
                <div className="pt-2 space-y-1">
                  <div className="flex items-center justify-center gap-1.5 text-blue-700 font-bold text-xs">
                    <Building2 className="w-4 h-4" />
                    <span className="truncate max-w-[240px]">{settings.companyName}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-semibold tracking-wider">
                    OFFICIAL EMPLOYEE ID CARD
                  </p>
                </div>

                {/* Employee Avatar */}
                <div className="space-y-3">
                  <div className="relative inline-block">
                    <img
                      src={employee.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                      alt={employee.name}
                      className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-md mx-auto ring-2 ring-slate-200"
                    />
                    <span className="absolute -bottom-1 -right-1 p-1 bg-emerald-500 text-white rounded-full ring-2 ring-white shadow-xs">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 leading-tight">
                      {employee.name}
                    </h3>
                    <p className="text-xs font-semibold text-blue-600 mt-0.5">
                      {employee.position}
                    </p>
                    <p className="text-[11px] text-slate-500 font-medium">
                      {employee.department}
                    </p>
                  </div>
                </div>

                {/* Sharp QR Code Box */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 inline-block shadow-inner">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`QR Code ${employee.empId}`}
                      className="w-44 h-44 mx-auto rounded-lg"
                    />
                  ) : (
                    <div className="w-44 h-44 flex items-center justify-center text-xs text-slate-400">
                      កំពុងបង្កើត QR...
                    </div>
                  )}
                  
                  <div className="mt-2 flex items-center justify-center gap-1.5 text-xs font-mono font-bold text-slate-800 bg-white py-1 px-3 rounded-lg border border-slate-200">
                    <span>{employee.empId}</span>
                    <button
                      type="button"
                      onClick={handleCopyId}
                      className="text-slate-400 hover:text-blue-600 transition-colors cursor-pointer"
                      title="ចម្លងលេខកូដ"
                    >
                      {isCopiedId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Card Footer Details */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                  <span>ចូលបម្រើការ: {employee.joinedDate || 'N/A'}</span>
                  <span className="font-mono text-emerald-600 font-bold">STATUS: ACTIVE</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 no-print">
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>ទាញយករូបភាពកូដ QR</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintBadge}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>ព្រីនប័ណ្ណសម្គាល់ (Print Badge)</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyId}
                  className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
                >
                  {isCopiedId ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{isCopiedId ? 'បានចម្លងរួចរាល់' : 'ចម្លងលេខសម្គាល់'}</span>
                </button>
              </div>

            </div>

          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TAB 3: PERSONAL ATTENDANCE HISTORY */}
        {/* ---------------------------------------------------- */}
        {activePortalTab === 'history' && (
          <div className="space-y-6 animate-fadeIn">
            
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    ប្រវត្តិវត្តមានផ្ទាល់ខ្លួន (My Attendance History)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    កំណត់ត្រាវត្តមានទាំងអស់ដែលត្រូវបានកត់ត្រាក្នុងប្រព័ន្ធ
                  </p>
                </div>

                <div className="text-xs font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
                  សរុបទាំងអស់: <span className="font-bold text-blue-700">{allMyRecords.length} លើក</span>
                </div>
              </div>

              {allMyRecords.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                    <History className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-slate-500">
                    មិនទាន់មានប្រវត្តិវត្តមាននៅឡើយទេ។ សូមធ្វើការស្កេនចូលនៅថ្ងៃដំបូងរបស់អ្នក!
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-600 text-xs font-bold">
                        <th className="py-3 px-4 rounded-l-xl">កាលបរិច្ឆេទ (Date)</th>
                        <th className="py-3 px-4">ម៉ោងចូល (Check In)</th>
                        <th className="py-3 px-4">ម៉ោងចេញ (Check Out)</th>
                        <th className="py-3 px-4">រយៈពេល (Duration)</th>
                        <th className="py-3 px-4">ស្ថានភាព (Status)</th>
                        <th className="py-3 px-4 rounded-r-xl">សម្គាល់</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {allMyRecords.map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                            {formatKhmerDate(rec.date)}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-emerald-700 font-bold whitespace-nowrap">
                            {rec.checkIn || '-'}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-blue-700 font-bold whitespace-nowrap">
                            {rec.checkOut || '-'}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                            {rec.checkIn && rec.checkOut 
                              ? calculateDurationString(rec.checkIn, rec.checkOut) 
                              : rec.checkIn && !rec.checkOut 
                              ? 'កំពុងបំពេញការងារ' 
                              : '-'}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                              rec.status === 'PRESENT'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : rec.status === 'LATE'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}>
                              {rec.status === 'PRESENT' ? 'មកទាន់ពេល' : rec.status === 'LATE' ? 'មកយឺត' : 'អវត្តមាន'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-500 text-xs max-w-xs truncate">
                            {rec.notes || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TAB 4: LEAVE & PERMISSION REQUESTS */}
        {/* ---------------------------------------------------- */}
        {activePortalTab === 'leave' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fadeIn">
            
            {/* Left: Submit New Leave Request */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-5">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span>ស្នើសុំច្បាប់ឈប់សម្រាក (Request Leave)</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  បំពេញទម្រង់ខាងក្រោមដើម្បីផ្ញើពាក្យស្នើសុំច្បាប់ទៅកាន់រដ្ឋបាល/Admin
                </p>
              </div>

              {leaveSuccessMsg && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{leaveSuccessMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmitLeave} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ប្រភេទច្បាប់ (Leave Type) <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value as LeaveType)}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                  >
                    <option value="ច្បាប់ឈឺ (Sick Leave)">ច្បាប់ឈឺ (Sick Leave)</option>
                    <option value="ច្បាប់ប្រចាំឆ្នាំ (Annual Leave)">ច្បាប់ប្រចាំឆ្នាំ (Annual Leave)</option>
                    <option value="ច្បាប់ផ្ទាល់ខ្លួន (Personal Leave)">ច្បាប់ផ្ទាល់ខ្លួន (Personal Leave)</option>
                    <option value="បេសកកម្មក្រៅ (External Mission)">បេសកកម្មក្រៅ (External Mission)</option>
                    <option value="ផ្សេងៗ (Other)">ផ្សេងៗ (Other)</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      ចាប់ពីថ្ងៃទី (From Date) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={leaveStartDate}
                      onChange={(e) => setLeaveStartDate(e.target.value)}
                      className="w-full text-xs sm:text-sm px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      ដល់ថ្ងៃទី (To Date) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={leaveEndDate}
                      onChange={(e) => setLeaveEndDate(e.target.value)}
                      className="w-full text-xs sm:text-sm px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    មូលហេតុនៃការសុំច្បាប់ (Reason / Details) <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    placeholder="បញ្ជាក់មូលហេតុច្បាស់លាស់នៃការសុំច្បាប់..."
                    className="w-full text-xs sm:text-sm p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingLeave}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Clock className="w-4 h-4" />
                  <span>{isSubmittingLeave ? 'កំពុងផ្ញើសំណើ...' : 'ផ្ញើពាក្យស្នើសុំច្បាប់'}</span>
                </button>
              </form>
            </div>

            {/* Right: List of Previous Leave Requests */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    ប្រវត្តិស្នើសុំច្បាប់របស់អ្នក (My Leave Requests)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    តាមដានស្ថានភាពនៃការអនុម័តពាក្យសុំច្បាប់
                  </p>
                </div>
                <span className="text-xs font-bold font-mono px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full border border-slate-200">
                  {leaveRequests.length} សំណើ
                </span>
              </div>

              {leaveRequests.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-2xl p-6">
                  <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                    <Clock className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-semibold text-slate-600">មិនទាន់មានសំណើសុំច្បាប់នៅឡើយទេ</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">អ្នកអាចដាក់ពាក្យស្នើសុំច្បាប់បានតាមទម្រង់ខាងឆ្វេង</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {leaveRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-4 rounded-2xl border border-slate-200 hover:border-blue-200 transition-all bg-slate-50/50 hover:bg-white space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {req.leaveType}
                          </span>
                          <span className="text-[11px] text-slate-500 font-mono">
                            ({req.startDate === req.endDate ? req.startDate : `${req.startDate} ដល់ ${req.endDate}`})
                          </span>
                        </div>

                        {/* Status Badge */}
                        {req.status === 'APPROVED' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>បានអនុម័ត</span>
                          </span>
                        ) : req.status === 'REJECTED' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                            <span>បដិសេធ</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>រង់ចាំការពិនិត្យ (Pending)</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-700 bg-white p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                        <strong className="text-slate-900">មូលហេតុ៖</strong> {req.reason}
                      </p>

                      {req.reviewComment && (
                        <div className="text-[11px] text-slate-600 bg-blue-50/60 border border-blue-100 p-2 rounded-lg flex items-center justify-between gap-2">
                          <span><strong>មតិឆ្លើយតបពីរដ្ឋបាល៖</strong> {req.reviewComment}</span>
                          {req.reviewedBy && <span className="text-[10px] text-slate-400 font-medium">ដោយ {req.reviewedBy}</span>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* TAB 5: MY PROFILE & SECURITY PIN SETTINGS */}
        {/* ---------------------------------------------------- */}
        {activePortalTab === 'profile' && (
          <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn">
            
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  កែប្រែព័ត៌មានផ្ទាល់ខ្លួន & លេខកូដសម្ងាត់ (Profile & Security)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  អ្នកអាចធ្វើបច្ចុប្បន្នភាពលេខទូរស័ព្ទ អ៊ីមែល រូបថត និងកំណត់លេខកូដសម្ងាត់ PIN ៤ខ្ទង់
                </p>
              </div>

              {profileSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{profileSuccessMsg}</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-5">
                
                {/* Avatar Edit */}
                <div className="flex items-center gap-4">
                  <img
                    src={editAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt="Avatar"
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-200 shadow-sm"
                  />
                  <div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handlePhotoUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                    >
                      ប្ដូររូបថត (Upload New Photo)
                    </button>
                    <p className="text-[10px] text-slate-400 mt-1">ទំហំអតិបរមា 3MB (PNG, JPG)</p>
                  </div>
                </div>

                {/* Read-Only Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      ឈ្មោះពេញ (Full Name):
                    </label>
                    <input
                      type="text"
                      value={employee.name}
                      disabled
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      លេខសម្គាល់ (Employee ID):
                    </label>
                    <input
                      type="text"
                      value={employee.empId}
                      disabled
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-mono font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      ផ្នែក / ដេប៉ាតឺម៉ង់:
                    </label>
                    <input
                      type="text"
                      value={employee.department}
                      disabled
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      មុខតំណែង:
                    </label>
                    <input
                      type="text"
                      value={employee.position}
                      disabled
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 cursor-not-allowed font-medium"
                    />
                  </div>
                </div>

                {/* Editable Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      លេខទូរស័ព្ទ (Phone Number):
                    </label>
                    <input
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="012 345 678"
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      អ៊ីមែល (Email):
                    </label>
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      placeholder="example@workplace.kh"
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                    />
                  </div>
                </div>

                {/* Security PIN code */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <label className="text-xs font-bold text-slate-800">
                      លេខកូដសម្ងាត់ការពារគណនី (4-Digit PIN Code):
                    </label>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    កំណត់លេខកូដ PIN ៤ខ្ទង់ (ឧ. 1234) ដើម្បីការពារកុំឱ្យអ្នកដទៃចូលប្រើប្រាស់គណនីរបស់អ្នក។ ទុកទទេប្រសិនបើមិនចង់ប្រើ PIN។
                  </p>
                  <input
                    type="password"
                    maxLength={6}
                    value={editPin}
                    onChange={(e) => setEditPin(e.target.value)}
                    placeholder="••••"
                    className="w-48 text-center text-sm font-mono tracking-widest px-3.5 py-2 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                  />
                </div>

                <div className="pt-3 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSavingProfile ? 'កំពុងរក្សាទុក...' : 'រក្សាទុកការផ្លាស់ប្ដូរ'}</span>
                  </button>
                </div>

              </form>
            </div>

          </div>
        )}

      </main>
    </div>
  );
};
