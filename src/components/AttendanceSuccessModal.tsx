import React, { useEffect } from 'react';
import { CheckCircle, AlertTriangle, XCircle, Clock, User, Building, Calendar, X, MapPin, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Employee, AttendanceRecord } from '../types';
import { formatKhmerDate } from '../utils/khmerDate';
import { formatDistanceKhmer } from '../utils/geoUtils';

interface AttendanceSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: {
    success: boolean;
    type: 'CHECK_IN' | 'CHECK_OUT' | 'ALREADY_COMPLETED' | 'NOT_FOUND' | 'ERROR';
    message: string;
    employee?: Employee;
    record?: AttendanceRecord;
  } | null;
}

export const AttendanceSuccessModal: React.FC<AttendanceSuccessModalProps> = ({
  isOpen,
  onClose,
  result,
}) => {
  useEffect(() => {
    if (isOpen && result?.success) {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#10b981', '#14b8a6', '#3b82f6', '#f59e0b'],
        });
      } catch {
        // Confetti unsupported or blocked
      }
    }
  }, [isOpen, result]);

  if (!isOpen || !result) return null;

  const isSuccess = result.success;
  const isCheckIn = result.type === 'CHECK_IN';
  const isCheckOut = result.type === 'CHECK_OUT';
  const isAlready = result.type === 'ALREADY_COMPLETED';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 shadow-2xl relative overflow-hidden">
        
        {/* Glow Header Accent */}
        <div className={`absolute top-0 left-0 right-0 h-1.5 ${
          isSuccess 
            ? isCheckIn 
              ? 'bg-emerald-600' 
              : 'bg-blue-600'
            : isAlready
              ? 'bg-amber-500'
              : 'bg-rose-500'
        }`} />

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mt-2">
          {/* Status Icon */}
          <div className="inline-flex items-center justify-center mb-3">
            {isSuccess ? (
              <div className={`w-16 h-16 rounded-xl flex items-center justify-center shadow-sm ${
                isCheckIn 
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                  : 'bg-blue-50 text-blue-600 border border-blue-200'
              }`}>
                <CheckCircle className="w-9 h-9" />
              </div>
            ) : isAlready ? (
              <div className="w-16 h-16 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center shadow-sm">
                <AlertTriangle className="w-9 h-9" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center shadow-sm">
                <XCircle className="w-9 h-9" />
              </div>
            )}
          </div>

          {/* Title */}
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            {isCheckIn && 'ស្កេនចូលធ្វើការជោគជ័យ (Check In)'}
            {isCheckOut && 'ស្កេនចេញពីធ្វើការជោគជ័យ (Check Out)'}
            {isAlready && 'បានស្កេនរួចរាល់ហើយ'}
            {result.type === 'NOT_FOUND' && 'រកមិនឃើញទិន្នន័យ'}
            {result.type === 'ERROR' && 'មានបញ្ហាស្កេន'}
          </h2>

          <p className="text-xs text-slate-600 mt-1 mb-4 font-medium">
            {result.message}
          </p>

          {/* Employee Badge Card (if recognized) */}
          {result.employee && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left space-y-3">
              <div className="flex items-center gap-3.5 pb-3 border-b border-slate-200">
                <img
                  src={result.employee.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                  alt={result.employee.name}
                  className="w-12 h-12 rounded-lg object-cover border border-slate-200"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      {result.employee.empId}
                    </span>
                    {result.record?.status && (
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        result.record.status === 'PRESENT' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {result.record.status === 'PRESENT' ? 'ទាន់ពេល' : 'មកយឺត'}
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm truncate mt-0.5">
                    {result.employee.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 truncate">
                    {result.employee.position}
                  </p>
                </div>
              </div>

              {/* Scan Time Details */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                  <span className="text-[10px] text-slate-500 block mb-0.5 font-medium">ម៉ោងចូល (Check In)</span>
                  <div className="flex items-center gap-1.5 font-mono font-bold text-emerald-700">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{result.record?.checkIn || '-'}</span>
                  </div>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                  <span className="text-[10px] text-slate-500 block mb-0.5 font-medium">ម៉ោងចេញ (Check Out)</span>
                  <div className="flex items-center gap-1.5 font-mono font-bold text-blue-700">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{result.record?.checkOut || 'មិនទាន់ចេញ'}</span>
                  </div>
                </div>
              </div>

              {/* Location Verification Tag */}
              {result.record?.locationVerified !== undefined && (
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-medium">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>ផ្ទៀងផ្ទាត់ទីតាំង GPS ការិយាល័យ</span>
                  </div>
                  {result.record.locationDistanceMeters !== undefined && (
                    <span className="font-mono font-bold text-emerald-800">
                      ចម្ងាយ {formatDistanceKhmer(result.record.locationDistanceMeters)}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Action Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full mt-5 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-lg text-sm transition-colors cursor-pointer shadow-sm"
          >
            យល់ព្រម (OK)
          </button>
        </div>

      </div>
    </div>
  );
};
