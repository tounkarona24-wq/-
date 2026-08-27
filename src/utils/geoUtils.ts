import { OfficeLocation } from '../types';

/**
 * Calculates the great-circle distance between two GPS coordinates using the Haversine formula
 * @returns Distance in meters
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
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

/**
 * Formats meter distance into natural Khmer text
 */
export function formatDistanceKhmer(meters: number): string {
  if (isNaN(meters)) return 'មិនកំណត់';
  if (meters < 1000) {
    return `${Math.round(meters)} ម៉ែត្រ`;
  }
  return `${(meters / 1000).toFixed(2)} គ.ម (km)`;
}

/**
 * Promise wrapper to get device GPS coordinates
 */
export function getDeviceCoordinates(): Promise<{
  latitude: number;
  longitude: number;
  accuracy: number;
}> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('ឧបករណ៍របស់អ្នកមិនគាំទ្រប្រព័ន្ធទីតាំង GPS ទេ (Geolocation is not supported)'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
      },
      (error) => {
        let msg = 'មិនអាចទាញយកទីតាំង GPS បានទេ';
        if (error.code === error.PERMISSION_DENIED) {
          msg = 'សូមអនុញ្ញាតបើកសិទ្ធិទីតាំង (Location Access) ក្នុង Browser ដើម្បីផ្ទៀងផ្ទាត់វត្តមាន';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          msg = 'ព័ត៌មានទីតាំងមិនដំណើរការ ឬគ្មានសេវា GPS';
        } else if (error.code === error.TIMEOUT) {
          msg = 'អស់ពេលក្នុងការទាញយកទីតាំង GPS សូមព្យាយាមម្តងទៀត';
        }
        reject(new Error(msg));
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 5000,
      }
    );
  });
}

/**
 * Validates if the employee is within the allowed geofenced radius
 */
export function checkLocationProximity(
  userLat: number,
  userLng: number,
  office: OfficeLocation
): {
  inRange: boolean;
  distanceMeters: number;
  message: string;
} {
  if (!office.enabled) {
    return {
      inRange: true,
      distanceMeters: 0,
      message: 'ការផ្ទៀងផ្ទាត់ទីតាំងត្រូវបានបិទ (Location verification is optional)',
    };
  }

  const distanceMeters = calculateDistanceMeters(
    userLat,
    userLng,
    office.latitude,
    office.longitude
  );

  const inRange = distanceMeters <= office.radiusMeters;

  if (inRange) {
    return {
      inRange: true,
      distanceMeters,
      message: `អ្នកស្ថិតក្នុងទីតាំងការិយាល័យ (ចម្ងាយ ${formatDistanceKhmer(distanceMeters)} / កំណត់អនុញ្ញាត ${formatDistanceKhmer(office.radiusMeters)})`,
    };
  } else {
    return {
      inRange: false,
      distanceMeters,
      message: `អ្នកនៅក្រៅទីតាំងអនុញ្ញាត! ចម្ងាយបច្ចុប្បន្ន ${formatDistanceKhmer(distanceMeters)} (កម្រិតអនុញ្ញាតត្រឹម ${formatDistanceKhmer(office.radiusMeters)})`,
    };
  }
}

export interface LocationPreset {
  name: string;
  nameEn: string;
  lat: number;
  lng: number;
  address: string;
}

export const CAMBODIA_LOCATION_PRESETS: LocationPreset[] = [
  {
    name: 'រាជធានីភ្នំពេញ - ខណ្ឌដូនពេញ (Phnom Penh Daun Penh)',
    nameEn: 'Daun Penh, Phnom Penh',
    lat: 11.5760,
    lng: 104.9230,
    address: 'មហាវិថីព្រះនរោត្តម សង្កាត់វត្តភ្នំ ខណ្ឌដូនពេញ រាជធានីភ្នំពេញ',
  },
  {
    name: 'រាជធានីភ្នំពេញ - បឹងកេងកង ១ (BKK1, Phnom Penh)',
    nameEn: 'BKK1, Chamkarmon, Phnom Penh',
    lat: 11.5510,
    lng: 104.9280,
    address: 'ផ្លូវលេខ ៥១ (Pasteur) សង្កាត់បឹងកេងកង១ រាជធានីភ្នំពេញ',
  },
  {
    name: 'រាជធានីភ្នំពេញ - ខណ្ឌទួលគោក (Toul Kork, Phnom Penh)',
    nameEn: 'Toul Kork, Phnom Penh',
    lat: 11.5740,
    lng: 104.8960,
    address: 'ផ្លូវលេខ ៣១៥ សង្កាត់បឹងកក់២ ខណ្ឌទួលគោក រាជធានីភ្នំពេញ',
  },
  {
    name: 'រាជធានីភ្នំពេញ - កោះពេជ្រ (Koh Pich / Diamond Island)',
    nameEn: 'Koh Pich, Phnom Penh',
    lat: 11.5540,
    lng: 104.9400,
    address: 'មជ្ឈមណ្ឌលពាណិជ្ជកម្មកោះពេជ្រ រាជធានីភ្នំពេញ',
  },
  {
    name: 'ខេត្តសៀមរាប - ក្រុងសៀមរាប (Siem Reap Central)',
    nameEn: 'Siem Reap City Center',
    lat: 13.3633,
    lng: 103.8564,
    address: 'វិថីស៊ីវត្ថា ក្រុងសៀមរាប ខេត្តសៀមរាប',
  },
  {
    name: 'ខេត្តបាត់ដំបង - ក្រុងបាត់ដំបង (Battambang Central)',
    nameEn: 'Battambang City Center',
    lat: 13.0957,
    lng: 103.2022,
    address: 'ផ្លូវលេខ ១ ក្រុងបាត់ដំបង ខេត្តបាត់ដំបង',
  },
];
