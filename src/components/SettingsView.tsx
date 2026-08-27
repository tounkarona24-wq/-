import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Clock, 
  Building2, 
  Volume2, 
  RotateCcw, 
  Download, 
  Upload, 
  Save, 
  CheckCircle2, 
  Database,
  Code2,
  HelpCircle,
  ShieldCheck,
  MapPin,
  Compass,
  Navigation,
  RefreshCw,
  LocateFixed,
  Layers
} from 'lucide-react';
import { WorkplaceSettings } from '../types';
import { StorageService } from '../utils/storage';
import { 
  getDeviceCoordinates, 
  formatDistanceKhmer, 
  calculateDistanceMeters, 
  CAMBODIA_LOCATION_PRESETS 
} from '../utils/geoUtils';

interface SettingsViewProps {
  settings: WorkplaceSettings;
  onUpdateSettings: (newSettings: WorkplaceSettings) => void;
  onResetDemo: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetDemo,
}) => {
  const [formSettings, setFormSettings] = useState<WorkplaceSettings>(settings);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'rules' | 'location' | 'data' | 'guide'>('rules');
  
  // Geolocation detector state
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsDetectMessage, setGpsDetectMessage] = useState<string | null>(null);
  const [myCurrentCoords, setMyCurrentCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  // Sync if parent settings change
  useEffect(() => {
    setFormSettings(settings);
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.saveSettings(formSettings);
    onUpdateSettings(formSettings);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // Detect current GPS location
  const handleDetectCurrentLocation = async () => {
    setIsDetectingGps(true);
    setGpsDetectMessage(null);
    try {
      const coords = await getDeviceCoordinates();
      setMyCurrentCoords({ latitude: coords.latitude, longitude: coords.longitude });
      setFormSettings({
        ...formSettings,
        officeLocation: {
          ...formSettings.officeLocation,
          latitude: Number(coords.latitude.toFixed(6)),
          longitude: Number(coords.longitude.toFixed(6)),
        },
      });
      setGpsDetectMessage(`បានកំណត់ទីតាំងជោគជ័យ! (កម្រិតភាពជាក់លាក់ ±${Math.round(coords.accuracy)}m)`);
    } catch (err: any) {
      setGpsDetectMessage(err.message || 'មិនអាចទាញយកទីតាំង GPS បានទេ');
    } finally {
      setIsDetectingGps(false);
    }
  };

  // Apply a preset location
  const handleApplyPreset = (presetIndex: number) => {
    const preset = CAMBODIA_LOCATION_PRESETS[presetIndex];
    if (!preset) return;
    setFormSettings({
      ...formSettings,
      officeLocation: {
        ...formSettings.officeLocation,
        name: preset.name,
        latitude: preset.lat,
        longitude: preset.lng,
        address: preset.address,
      },
    });
  };

  // Export full JSON backup
  const handleExportBackup = () => {
    const backup = {
      employees: StorageService.getEmployees(),
      attendance: StorageService.getAttendanceRecords(),
      settings: StorageService.getSettings(),
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-system-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  // Import JSON backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.employees && json.attendance) {
          StorageService.saveEmployees(json.employees);
          StorageService.saveAttendanceRecords(json.attendance);
          if (json.settings) StorageService.saveSettings(json.settings);
          alert('បានទាញយកទិន្នន័យត្រឡប់មកវិញដោយជោគជ័យ!');
          window.location.reload();
        } else {
          alert('ទម្រង់ឯកសារមិនត្រឹមត្រូវទេ!');
        }
      } catch {
        alert('មានបញ្ហាក្នុងការអានឯកសារ JSON!');
      }
    };
    reader.readAsText(file);
  };

  const office = formSettings.officeLocation;

  // Calculate live test distance if current coords are available
  const liveTestDistance = myCurrentCoords && office
    ? calculateDistanceMeters(myCurrentCoords.latitude, myCurrentCoords.longitude, office.latitude, office.longitude)
    : null;

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-600" />
          <span>ការកំណត់ប្រព័ន្ធ & បទបញ្ជាវត្តមាន (Settings & Rules)</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          កំណត់ម៉ោងចូលការងារ ទីតាំងស្កេន GPS Geofencing ការបម្រុងទុកទិន្នន័យ និងព័ត៌មានក្រុមហ៊ុន
        </p>
      </div>

      {/* Sub Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('rules')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            activeSubTab === 'rules'
              ? 'bg-blue-50 text-blue-700 border border-blue-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          បទបញ្ជាវត្តមាន & ក្រុមហ៊ុន
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('location')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
            activeSubTab === 'location'
              ? 'bg-blue-50 text-blue-700 border border-blue-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>ទីតាំងស្កេន & Geofencing</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('data')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            activeSubTab === 'data'
              ? 'bg-blue-50 text-blue-700 border border-blue-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          គ្រប់គ្រងទិន្នន័យ & Backup
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('guide')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            activeSubTab === 'guide'
              ? 'bg-blue-50 text-blue-700 border border-blue-200'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          ការណែនាំដំឡើង (Setup Guide)
        </button>
      </div>

      {/* TAB 1: RULES & GENERAL */}
      {activeSubTab === 'rules' && (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm space-y-6">
          
          {saveSuccess && (
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-fadeIn font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>បានរក្សាទុកការកំណត់ដោយជោគជ័យ!</span>
            </div>
          )}

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>ព័ត៌មានក្រុមហ៊ុន / ស្ថាប័ន</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ឈ្មោះក្រុមហ៊ុន ឬស្ថាប័ន (Company Name)
              </label>
              <input
                type="text"
                value={formSettings.companyName}
                onChange={(e) => setFormSettings({ ...formSettings, companyName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ពាក្យស្លោក ឬចំណងជើងរង (Subtitle)
              </label>
              <input
                type="text"
                value={formSettings.companySubtitle}
                onChange={(e) => setFormSettings({ ...formSettings, companySubtitle: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Working Hours & Rules */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>ម៉ោងការងារ & បទបញ្ជាកត់ត្រាវត្តមាន (Working Rules)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ម៉ោងចាប់ផ្ដើមការងារ / មកទាន់ពេល (Normal Check-In Cutoff)
                </label>
                <input
                  type="time"
                  value={formSettings.workStartTime}
                  onChange={(e) => setFormSettings({ ...formSettings, workStartTime: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-blue-500 focus:bg-white"
                  required
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  ស្កេនមុន ឬត្រឹមម៉ោងនេះ = <strong className="text-emerald-700">ទាន់ពេល (On Time)</strong>, ក្រោយម៉ោងនេះ = <strong className="text-amber-700">មកយឺត (Late)</strong>
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ម៉ោងបញ្ចប់ការងារ (Normal Check-Out Time)
                </label>
                <input
                  type="time"
                  value={formSettings.workEndTime}
                  onChange={(e) => setFormSettings({ ...formSettings, workEndTime: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-blue-500 focus:bg-white"
                  required
                />
              </div>
            </div>
          </div>

          {/* Device and Audio preferences */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
              <Volume2 className="w-4 h-4 text-blue-600" />
              <span>សំឡេង & រំញ័រពេលស្កេន QR (Scan Feedback)</span>
            </h3>

            <div className="space-y-2 text-xs">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formSettings.soundEnabled}
                  onChange={(e) => setFormSettings({ ...formSettings, soundEnabled: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                />
                <span className="text-slate-700 font-medium">បើកសំឡេង Chime ពេលស្កេនជោគជ័យ (Audio Feedback)</span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formSettings.hapticEnabled}
                  onChange={(e) => setFormSettings({ ...formSettings, hapticEnabled: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                />
                <span className="text-slate-700 font-medium">បើករំញ័រទូរស័ព្ទដៃពេលស្កេន (Vibration / Haptic)</span>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg text-xs sm:text-sm shadow-sm transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>រក្សាទុកការកំណត់</span>
            </button>
          </div>

        </form>
      )}

      {/* TAB 2: LOCATION & GEOFENCING */}
      {activeSubTab === 'location' && (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm space-y-6">
          
          {saveSuccess && (
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-fadeIn font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>បានរក្សាទុកទីតាំងការិយាល័យដោយជោគជ័យ!</span>
            </div>
          )}

          {/* Master Location Toggle */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <h4 className="font-bold text-slate-900 text-sm">
                  បើកដំណើរការផ្ទៀងផ្ទាត់ទីតាំង GPS (GPS Geofence Verification)
                </h4>
              </div>
              <p className="text-xs text-slate-500">
                នៅពេលបើក ពេលបុគ្គលិកស្កេន QR រួម ប្រព័ន្ធនឹងពិនិត្យចម្ងាយ GPS របស់ពួកគេធៀបនឹងការិយាល័យ
              </p>
            </div>

            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={office.enabled}
                onChange={(e) => setFormSettings({
                  ...formSettings,
                  officeLocation: { ...office, enabled: e.target.checked }
                })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          {/* Quick Auto Detect Button */}
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h5 className="font-bold text-xs text-blue-900 flex items-center gap-1.5">
                <LocateFixed className="w-4 h-4 text-blue-600" />
                <span>កំណត់ទីតាំងការិយាល័យតាមទីតាំងបច្ចុប្បន្នរបស់អ្នក (Auto Detect GPS)</span>
              </h5>
              <p className="text-[11px] text-blue-700">
                ចុចប៊ូតុងនេះពេលអ្នកកំពុងឈរនៅក្នុងការិយាល័យ ដើម្បីទាញយកកូអរដោនេ Lat/Long ស្វ័យប្រវត្តិ
              </p>
              {gpsDetectMessage && (
                <p className="text-[11px] font-semibold text-emerald-700 pt-1">
                  ✓ {gpsDetectMessage}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleDetectCurrentLocation}
              disabled={isDetectingGps}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer shrink-0 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isDetectingGps ? 'animate-spin' : ''}`} />
              <span>{isDetectingGps ? 'កំពុងទាញយក GPS...' : 'ចាប់យកទីតាំងខ្ញុំ'}</span>
            </button>
          </div>

          {/* Presets dropdown */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700">
              ជ្រើសរើសទីតាំងគំរូក្នុងប្រទេសកម្ពុជា (Cambodia Presets)៖
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {CAMBODIA_LOCATION_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(idx)}
                  className="p-2.5 rounded-lg border border-slate-200 hover:border-blue-400 bg-slate-50 hover:bg-blue-50 text-left transition-all cursor-pointer"
                >
                  <p className="font-bold text-xs text-slate-900 truncate">{preset.name.split(' (')[0]}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{preset.lat}, {preset.lng}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Office Details & Coordinates Form */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ឈ្មោះទីតាំងការិយាល័យ (Location Name)
              </label>
              <input
                type="text"
                value={office.name}
                onChange={(e) => setFormSettings({
                  ...formSettings,
                  officeLocation: { ...office, name: e.target.value }
                })}
                placeholder="ឧទាហរណ៍៖ ការិយាល័យកណ្តាល - ភ្នំពេញ"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                អាសយដ្ឋានការិយាល័យ (Office Address)
              </label>
              <input
                type="text"
                value={office.address || ''}
                onChange={(e) => setFormSettings({
                  ...formSettings,
                  officeLocation: { ...office, address: e.target.value }
                })}
                placeholder="ឧទាហរណ៍៖ មហាវិថីព្រះនរោត្តម សង្កាត់បឹងកេងកង១ រាជធានីភ្នំពេញ"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                រយៈទទឹង Latitude (° N)
              </label>
              <input
                type="number"
                step="0.000001"
                value={office.latitude}
                onChange={(e) => setFormSettings({
                  ...formSettings,
                  officeLocation: { ...office, latitude: parseFloat(e.target.value) || 0 }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                រយៈបណ្តោយ Longitude (° E)
              </label>
              <input
                type="number"
                step="0.000001"
                value={office.longitude}
                onChange={(e) => setFormSettings({
                  ...formSettings,
                  officeLocation: { ...office, longitude: parseFloat(e.target.value) || 0 }
                })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                រង្វង់ចម្ងាយអនុញ្ញាតស្កេន Geofence Radius ({office.radiusMeters} ម៉ែត្រ)
              </label>
              
              {/* Radius Preset Quick Chips */}
              <div className="flex flex-wrap gap-2 mb-2">
                {[50, 100, 150, 250, 500, 1000].map((rad) => (
                  <button
                    key={rad}
                    type="button"
                    onClick={() => setFormSettings({
                      ...formSettings,
                      officeLocation: { ...office, radiusMeters: rad }
                    })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                      office.radiusMeters === rad
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {formatDistanceKhmer(rad)} {rad === 150 ? '(ស្ដង់ដារ)' : ''}
                  </button>
                ))}
              </div>

              <input
                type="range"
                min="20"
                max="2000"
                step="10"
                value={office.radiusMeters}
                onChange={(e) => setFormSettings({
                  ...formSettings,
                  officeLocation: { ...office, radiusMeters: parseInt(e.target.value, 10) || 100 }
                })}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                <span>២០ ម៉ែត្រ (អគារតែមួយ)</span>
                <span>១៥០ ម៉ែត្រ (បរិវេណការិយាល័យ)</span>
                <span>២ គីឡូម៉ែត្រ (តំបន់ធំ)</span>
              </div>
            </div>
          </div>

          {/* Distance preview test */}
          {liveTestDistance !== null && (
            <div className={`p-4 rounded-xl border flex items-center justify-between ${
              liveTestDistance <= office.radiusMeters
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}>
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 shrink-0" />
                <div className="text-xs">
                  <span className="font-bold">ការធ្វើតេស្តចម្ងាយបច្ចុប្បន្ន៖ </span>
                  <span>{formatDistanceKhmer(liveTestDistance)} (ស្ថានភាព៖ {liveTestDistance <= office.radiusMeters ? '✓ ក្នុងរង្វង់អនុញ្ញាត' : '✗ ក្រៅរង្វង់អនុញ្ញាត'})</span>
                </div>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-lg text-xs sm:text-sm shadow-sm transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>រក្សាទុកទីតាំង</span>
            </button>
          </div>

        </form>
      )}

      {/* TAB 3: DATA & BACKUP */}
      {activeSubTab === 'data' && (
        <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm space-y-6">
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-600" />
              <span>ទាញយក និងរក្សាទុកទិន្នន័យ (Data Backup & Restore)</span>
            </h3>
            <p className="text-xs text-slate-500">
              ទិន្នន័យបច្ចុប្បន្នត្រូវបានរក្សាទុកដោយសុវត្ថិភាពលើ Browser LocalStorage។ អ្នកអាចទាញយកឯកសារ Backup JSON ឬបញ្ចូលទិន្នន័យចាស់ឡើងវិញបានគ្រប់ពេល។
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Export JSON Card */}
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-900 text-sm">ទាញយកឯកសារបម្រុងទុក (Export Backup)</h4>
              <p className="text-xs text-slate-500">
                ទាញយកទិន្នន័យបុគ្គលិកទាំងអស់ និងប្រវត្តិវត្តមានជាឯកសារ JSON ពេញលេញ។
              </p>
              <button
                type="button"
                onClick={handleExportBackup}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>ទាញយក JSON Backup</span>
              </button>
            </div>

            {/* Import JSON Card */}
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-900 text-sm">បញ្ចូលឯកសារបម្រុងទុក (Import Backup)</h4>
              <p className="text-xs text-slate-500">
                បញ្ចូលទិន្នន័យពីឯកសារ JSON ដែលបាន Export ពីមុនមកជំនួសវិញ។
              </p>
              <label className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs flex items-center justify-center gap-2 border border-slate-300 transition-colors cursor-pointer text-center">
                <Upload className="w-4 h-4 text-slate-500" />
                <span>ជ្រើសរើសឯកសារ JSON</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </label>
            </div>

          </div>

          {/* Reset Demo Data Card */}
          <div className="p-5 rounded-xl bg-rose-50 border border-rose-200 space-y-3">
            <h4 className="font-bold text-rose-800 text-sm flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-rose-600" />
              <span>កំណត់ប្រព័ន្ធឡើងវិញជា Demo (Reset to Default Demo)</span>
            </h4>
            <p className="text-xs text-rose-700">
              ការកំណត់នេះនឹងលុបទិន្នន័យទាំងអស់ ហើយបញ្ចូលទិន្នន័យគំរូដើម (បុគ្គលិកគំរូ ៨ នាក់ និងវត្តមានគំរូ) មកវិញ។
            </p>
            <button
              type="button"
              onClick={() => {
                if (confirm('តើអ្នកពិតជាចង់កំណត់ទិន្នន័យទៅជា Demo ដើមវិញមែនទេ?')) {
                  onResetDemo();
                  alert('បានកំណត់ទិន្នន័យទៅជា Demo រួចរាល់!');
                }
              }}
              className="py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-xs transition-colors cursor-pointer shadow-sm"
            >
              កំណត់ឡើងវិញជា Demo
            </button>
          </div>

        </div>
      )}

      {/* TAB 4: SETUP & RUN LOCALLY GUIDE */}
      {activeSubTab === 'guide' && (
        <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-sm space-y-5 text-xs text-slate-700 leading-relaxed">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-blue-600" />
              <span>ការណែនាំអំពីរបៀបដំណើរការ Local & តភ្ជាប់ Cloud Database</span>
            </h3>
            <p className="text-slate-500">
              រចនាសម្ព័ន្ធកូដត្រូវបានរៀបចំយ៉ាងត្រឹមត្រូវសម្រាប់ដំណើរការលើម៉ាស៊ីនផ្ទាល់ខ្លួន ឬភ្ជាប់ជាមួយ Supabase / Firebase
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-blue-700 text-sm">១. របៀបដំណើរការ Website លើកុំព្យូទ័រ Local</h4>
            <div className="bg-slate-900 p-4 rounded-lg font-mono text-[11px] text-slate-200 space-y-1 border border-slate-800">
              <p className="text-slate-400"># 1. ចូលទៅកាន់ថត Folder នៃគម្រោង</p>
              <p className="text-white">cd khmer-attendance-system</p>
              <p className="text-slate-400 pt-1"># 2. ដំឡើង Dependencies</p>
              <p className="text-white">npm install</p>
              <p className="text-slate-400 pt-1"># 3. ចាប់ផ្ដើម Dev Server</p>
              <p className="text-white">npm run dev</p>
              <p className="text-emerald-400 pt-1"># បើក Browser ចូល: http://localhost:3000</p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold text-blue-700 text-sm">២. របៀបភ្ជាប់ជាមួយ Online Database (Supabase / Firebase Firestore)</h4>
            <p>
              នៅក្នុង <code className="text-blue-700 font-mono bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded">src/utils/storage.ts</code> ត្រូវបានបំបែកជា Class <strong>StorageService</strong> ជាមួយ Function ច្បាស់លាស់៖
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-600 ml-2">
              <li><code className="text-slate-900 font-semibold">getEmployees()</code> & <code className="text-slate-900 font-semibold">addEmployee()</code></li>
              <li><code className="text-slate-900 font-semibold">getAttendanceRecords()</code> & <code className="text-slate-900 font-semibold">processQrScan()</code></li>
            </ul>
            <p>
              អ្នកគ្រាន់តែប្តូរការហៅពី <code className="text-slate-800 font-mono bg-slate-100 px-1 rounded">localStorage.getItem</code> ទៅជា <code className="text-slate-800 font-mono bg-slate-100 px-1 rounded">supabase.from('attendance').select('*')</code> ឬ <code className="text-slate-800 font-mono bg-slate-100 px-1 rounded">firestore.collection('attendance')</code> ជាការស្រេច។
            </p>
          </div>

          <div className="p-4 bg-blue-50 rounded-xl border border-blue-200 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-blue-900 text-xs">គណនីចូលប្រើ Admin ដើម (Default Credentials)</p>
              <p className="text-blue-700 text-[11px] mt-0.5">
                Username: <strong className="font-mono text-blue-950">admin</strong> | Password: <strong className="font-mono text-blue-950">123456</strong>
              </p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

