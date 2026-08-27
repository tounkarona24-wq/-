import React, { useState, useEffect, useCallback } from 'react';
import { 
  X, 
  MapPin, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Search, 
  Clock, 
  ShieldCheck, 
  UserCheck, 
  Navigation,
  Compass,
  Building2,
  LogIn,
  LogOut
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Employee, WorkplaceSettings, AttendanceRecord } from '../types';
import { StorageService } from '../utils/storage';
import { getTodayDateString, getCurrentTimeString } from '../utils/khmerDate';
import { getDeviceCoordinates, checkLocationProximity, formatDistanceKhmer } from '../utils/geoUtils';

interface SelfCheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  settings: WorkplaceSettings;
  onSuccess: (result: {
    success: boolean;
    type: 'CHECK_IN' | 'CHECK_OUT' | 'ALREADY_COMPLETED' | 'NOT_FOUND' | 'ERROR';
    message: string;
    employee?: Employee;
    record?: AttendanceRecord;
  }) => void;
  onNavigateToRegister?: () => void;
}

export const SelfCheckInModal: React.FC<SelfCheckInModalProps> = ({
  isOpen,
  onClose,
  employees,
  settings,
  onSuccess,
  onNavigateToRegister,
}) => {
  const [selectedEmpId, setSelectedEmpId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Geolocation state
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(true);
  const [userCoords, setUserCoords] = useState<{ latitude: number; longitude: number; accuracy: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>(getCurrentTimeString());

  // Update live clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(getCurrentTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch current GPS location
  const fetchLocation = useCallback(async () => {
    if (!settings.officeLocation?.enabled) {
      setIsLoadingLocation(false);
      return;
    }

    setIsLoadingLocation(true);
    setLocationError(null);

    try {
      const coords = await getDeviceCoordinates();
      setUserCoords(coords);
    } catch (err: any) {
      setLocationError(err.message || 'មិនអាចទាញយកទីតាំង GPS បានទេ');
    } finally {
      setIsLoadingLocation(false);
    }
  }, [settings.officeLocation?.enabled]);

  useEffect(() => {
    if (isOpen) {
      fetchLocation();
    }
  }, [isOpen, fetchLocation]);

  if (!isOpen) return null;

  // Proximity check
  const proximity = userCoords && settings.officeLocation?.enabled
    ? checkLocationProximity(userCoords.latitude, userCoords.longitude, settings.officeLocation)
    : { inRange: true, distanceMeters: 0, message: '' };

  const canProceed = !settings.officeLocation?.enabled || (userCoords && proximity.inRange);

  // Filter active employees
  const activeEmployees = employees.filter(e => e.status === 'ACTIVE');
  const filteredEmployees = activeEmployees.filter(e => 
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.empId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedEmployee = activeEmployees.find(e => e.empId === selectedEmpId);

  // Check today's status for selected employee
  const todayRecords = StorageService.getAttendanceRecords().filter(r => r.date === getTodayDateString());
  const selectedRecord = selectedEmployee 
    ? todayRecords.find(r => r.empId.toUpperCase() === selectedEmployee.empId.toUpperCase())
    : undefined;

  const handleSelfCheckIn = () => {
    if (!selectedEmployee) return;

    if (settings.officeLocation?.enabled && !canProceed) {
      alert(`មិនអាចកត់ត្រាវត្តមានបានទេ៖ ${proximity.message}`);
      return;
    }

    setIsProcessing(true);

    try {
      const nowStr = getCurrentTimeString();
      const locationData = userCoords ? {
        lat: userCoords.latitude,
        lng: userCoords.longitude,
        distanceMeters: proximity.distanceMeters,
        verified: proximity.inRange,
      } : undefined;

      const result = StorageService.processQrScan(
        selectedEmployee.empId,
        nowStr,
        getTodayDateString(),
        locationData,
        'SHARED_STATION_QR'
      );

      if (result.success) {
        // Fire confetti
        try {
          confetti({
            particleCount: 70,
            spread: 60,
            origin: { y: 0.6 },
            colors: ['#2563eb', '#10b981', '#06b6d4'],
          });
        } catch {
          // ignore
        }
      }

      onSuccess(result);
      onClose();
    } catch (err: any) {
      alert(`មានបញ្ហា៖ ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                កត់ត្រាវត្តមានផ្ទាល់ខ្លួន (Self Check-In)
              </h3>
              <p className="text-[11px] text-slate-500">
                ផ្ទៀងផ្ទាត់ទីតាំង GPS & កត់ត្រាវត្តមានភ្លាមៗ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          
          {/* Real-time Clock & Target Office Banner */}
          <div className="bg-slate-900 text-white p-4 rounded-xl flex items-center justify-between shadow-sm">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs text-blue-300 font-semibold">
                <Building2 className="w-3.5 h-3.5" />
                <span>{settings.officeLocation?.name || settings.companyName}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                ម៉ោងចូលកំណត់៖ មុន {settings.workStartTime} ព្រឹក
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono font-bold text-xl text-white tracking-wider">
                {currentTime}
              </span>
              <span className="block text-[10px] text-emerald-400 font-semibold">
                ម៉ោងកម្ពុជា (ICT)
              </span>
            </div>
          </div>

          {/* Location Verification Status Box */}
          {settings.officeLocation?.enabled ? (
            <div className={`p-4 rounded-xl border transition-all ${
              isLoadingLocation
                ? 'bg-slate-50 border-slate-200 text-slate-600'
                : locationError
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : proximity.inRange
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  {isLoadingLocation ? (
                    <RefreshCw className="w-5 h-5 text-blue-600 animate-spin shrink-0 mt-0.5" />
                  ) : locationError ? (
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  ) : proximity.inRange ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <MapPin className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  )}

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-xs">
                        {isLoadingLocation && 'កំពុងពិនិត្យទីតាំង GPS របស់អ្នក...'}
                        {!isLoadingLocation && locationError && 'មិនអាចកំណត់ទីតាំងបាន'}
                        {!isLoadingLocation && !locationError && proximity.inRange && 'ទីតាំងត្រឹមត្រូវ (ក្នុងបរិវេណការិយាល័យ)'}
                        {!isLoadingLocation && !locationError && !proximity.inRange && 'នៅក្រៅបរិវេណការិយាល័យ'}
                      </h4>
                      {userCoords && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded font-mono font-bold bg-white border border-slate-300 text-slate-700">
                          ±{Math.round(userCoords.accuracy)}m
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] leading-relaxed">
                      {isLoadingLocation && 'សូមរង់ចាំបន្តិច ប្រព័ន្ធកំពុងផ្ទៀងផ្ទាត់ចម្ងាយពីការិយាល័យ...'}
                      {locationError && locationError}
                      {!isLoadingLocation && !locationError && (
                        <span>
                          ចម្ងាយពីការិយាល័យ៖ <strong>{formatDistanceKhmer(proximity.distanceMeters)}</strong> (កម្រិតអនុញ្ញាត <strong>{formatDistanceKhmer(settings.officeLocation.radiusMeters)}</strong>)
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={fetchLocation}
                  disabled={isLoadingLocation}
                  className="px-2.5 py-1 text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-md shrink-0 flex items-center gap-1 shadow-xs cursor-pointer transition-colors"
                  title="ទាញយកទីតាំងឡើងវិញ"
                >
                  <RefreshCw className={`w-3 h-3 ${isLoadingLocation ? 'animate-spin' : ''}`} />
                  <span>ផ្ទុកឡើងវិញ</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-xs flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>ការផ្ទៀងផ្ទាត់ទីតាំងត្រូវបានបិទ - អ្នកអាចកត់ត្រាវត្តមានដោយសេរី</span>
            </div>
          )}

          {/* Employee Selection */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-800">
              ជ្រើសរើស ឬស្វែងរកឈ្មោះបុគ្គលិក (Select Your Name)៖
            </label>

            {/* Search input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ស្វែងរកតាមឈ្មោះ, ID (ឧ. EMP-001), ផ្នែក..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            {/* Employee List Chips / Grid */}
            <div className="max-h-48 overflow-y-auto space-y-1.5 border border-slate-200 rounded-xl p-2 bg-slate-50/50">
              {filteredEmployees.length === 0 ? (
                <div className="text-center py-5 space-y-2">
                  <p className="text-xs text-slate-500">រកមិនឃើញបុគ្គលិកតាមការស្វែងរកនេះទេ</p>
                  {onNavigateToRegister && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateToRegister();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs hover:bg-blue-100 border border-blue-200 transition-colors cursor-pointer"
                    >
                      <span>+ ចុះឈ្មោះបុគ្គលិកថ្មីនៅទីនេះ</span>
                    </button>
                  )}
                </div>
              ) : (
                filteredEmployees.map(emp => {
                  const isSelected = selectedEmpId === emp.empId;
                  const empRec = todayRecords.find(r => r.empId.toUpperCase() === emp.empId.toUpperCase());
                  
                  return (
                    <div
                      key={emp.empId}
                      onClick={() => setSelectedEmpId(emp.empId)}
                      className={`p-2.5 rounded-lg border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                        isSelected 
                          ? 'bg-blue-50 border-blue-500 text-blue-950 shadow-xs' 
                          : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={emp.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80'}
                          alt={emp.name}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs truncate">{emp.name}</span>
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200">
                              {emp.empId}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 truncate">{emp.position}</p>
                        </div>
                      </div>

                      {/* Status pill */}
                      <div className="shrink-0 text-right">
                        {empRec ? (
                          empRec.checkOut ? (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                              ចេញរួច ({empRec.checkOut})
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              បានចូល ({empRec.checkIn})
                            </span>
                          )
                        ) : (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                            មិនទាន់ចូល
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Selected Employee Preview Action Card */}
          {selectedEmployee && (
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">ស្ថានភាពថ្ងៃនេះ៖</span>
                <span className="text-xs font-bold text-blue-700">
                  {selectedRecord 
                    ? selectedRecord.checkOut 
                      ? '✓ បានស្កេនចូល និងចេញរួចរាល់' 
                      : '✓ បានស្កេនចូលម៉ោង ' + selectedRecord.checkIn 
                    : '○ មិនទាន់មានវត្តមានថ្ងៃនេះ'}
                </span>
              </div>

              <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-slate-200">
                <img
                  src={selectedEmployee.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                  alt={selectedEmployee.name}
                  className="w-12 h-12 rounded-lg object-cover border border-slate-200"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-slate-900 text-sm">{selectedEmployee.name}</h4>
                  <p className="text-xs text-blue-700 font-medium">{selectedEmployee.position}</p>
                  <p className="text-[11px] text-slate-500">{selectedEmployee.department}</p>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="button"
                onClick={handleSelfCheckIn}
                disabled={isProcessing || (settings.officeLocation?.enabled && !canProceed)}
                className={`w-full py-3 rounded-lg font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  settings.officeLocation?.enabled && !canProceed
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : selectedRecord && !selectedRecord.checkOut
                      ? 'bg-amber-600 hover:bg-amber-700 text-white'
                      : selectedRecord && selectedRecord.checkOut
                        ? 'bg-slate-800 hover:bg-slate-900 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white active:scale-[0.99]'
                }`}
              >
                {isProcessing ? (
                  <span className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    កំពុងកត់ត្រា...
                  </span>
                ) : (
                  <>
                    {selectedRecord ? (
                      selectedRecord.checkOut ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>បានស្កេនរួចរាល់ហើយសម្រាប់ថ្ងៃនេះ</span>
                        </>
                      ) : (
                        <>
                          <LogOut className="w-4 h-4" />
                          <span>កត់ត្រាវត្តមាន «ចេញពីធ្វើការ» (Check Out)</span>
                        </>
                      )
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" />
                        <span>កត់ត្រាវត្តមាន «ចូលធ្វើការ» (Check In)</span>
                      </>
                    )}
                  </>
                )}
              </button>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
          <Navigation className="w-3.5 h-3.5 text-blue-600" />
          <span>ការស្កេននឹងកត់ត្រាកូអរដោនេទីតាំង និងពេលវេលាជាក់ស្តែងចូលក្នុងប្រព័ន្ធ</span>
        </div>

      </div>
    </div>
  );
};
