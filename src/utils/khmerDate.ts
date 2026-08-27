/**
 * Utility functions for Khmer Dates, Timers, and Audio Feedback
 */

export const KHMER_MONTHS = [
  'មករា', 'កុម្ភៈ', 'មីនា', 'មេសា', 'ឧសភា', 'មិថុនា',
  'កក្កដា', 'សីហា', 'កញ្ញា', 'តុលា', 'វិច្ឆិកា', 'ធ្នូ'
];

export const KHMER_DAYS = [
  'អាទិត្យ', 'ច័ន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហស្បតិ៍', 'សុក្រ', 'សៅរ៍'
];

export const KHMER_NUMERALS = ['០', '១', '២', '៣', '៤', '៥', '៦', '៧', '៨', '៩'];

export function toKhmerNumber(num: number | string): string {
  const str = String(num);
  return str.replace(/\d/g, (d) => KHMER_NUMERALS[parseInt(d, 10)]);
}

/**
 * Returns formatted date in Khmer, e.g. "ថ្ងៃព្រហស្បតិ៍ ទី២៧ ខែសីហា ឆ្នាំ២០២៦"
 */
export function formatKhmerDate(dateInput: Date | string = new Date(), useKhmerDigits = false): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return String(dateInput);

  const dayOfWeek = KHMER_DAYS[d.getDay()];
  const dateNum = d.getDate();
  const monthName = KHMER_MONTHS[d.getMonth()];
  const year = d.getFullYear();

  if (useKhmerDigits) {
    return `ថ្ងៃ${dayOfWeek} ទី${toKhmerNumber(dateNum)} ខែ${monthName} ឆ្នាំ${toKhmerNumber(year)}`;
  }
  return `ថ្ងៃ${dayOfWeek} ទី${dateNum} ខែ${monthName} ឆ្នាំ${year}`;
}

/**
 * Returns today's ISO string: YYYY-MM-DD
 */
export function getTodayDateString(d: Date = new Date()): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns current time formatted as HH:mm:ss
 */
export function getCurrentTimeString(d: Date = new Date()): string {
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

/**
 * Determines if check-in is Late or On-time based on cutoff (default "08:00")
 */
export function evaluateCheckInStatus(timeStr: string, cutoffTimeStr = '08:00'): 'PRESENT' | 'LATE' {
  // timeStr: "07:55:00" or "08:12:00"
  // cutoff: "08:00" or "08:00:00"
  const [h1, m1, s1 = 0] = timeStr.split(':').map(Number);
  const [h2, m2, s2 = 0] = cutoffTimeStr.split(':').map(Number);

  const totalSecs1 = h1 * 3600 + m1 * 60 + Number(s1);
  const totalSecs2 = h2 * 3600 + m2 * 60 + Number(s2);

  // <= cutoff is On Time (PRESENT), > cutoff is LATE
  return totalSecs1 <= totalSecs2 ? 'PRESENT' : 'LATE';
}

/**
 * Calculates duration between two HH:mm:ss strings in hours and minutes
 */
export function calculateDurationString(startStr: string, endStr: string | null): string {
  if (!endStr) return '-';
  const [h1, m1, s1 = 0] = startStr.split(':').map(Number);
  const [h2, m2, s2 = 0] = endStr.split(':').map(Number);

  let diffSec = (h2 * 3600 + m2 * 60 + s2) - (h1 * 3600 + m1 * 60 + s1);
  if (diffSec < 0) diffSec = 0;

  const hours = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);

  if (hours > 0) {
    return `${hours} ម៉ោង ${mins} នាទី`;
  }
  return `${mins} នាទី`;
}

/**
 * Audio Synthesis for scanning feedback using Web Audio API (zero external assets needed)
 */
class AudioManager {
  private ctx: AudioContext | null = null;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  // Pleasant ascending chime for Check-In
  playCheckInSound() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12); // A5

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.35);
    } catch {
      // Audio autoplay blocked or unsupported
    }
  }

  // Harmonic chord chime for Check-Out
  playCheckOutSound() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      [523.25, 659.25, 783.99].forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);

        gain.gain.setValueAtTime(0.2, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.35);
      });
    } catch {
      // Ignore
    }
  }

  // Gentle warning tone for duplicate or already checked out
  playWarningSound() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(329.63, now); // E4
      osc.frequency.linearRampToValueAtTime(261.63, now + 0.2); // C4

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.28);
    } catch {
      // Ignore
    }
  }
}

export const soundEffects = new AudioManager();
