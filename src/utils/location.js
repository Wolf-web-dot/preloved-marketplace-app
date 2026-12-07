import { Geolocation } from '@capacitor/geolocation';

// Default fallback: Siwalankerto / UK Petra Surabaya
export const DEFAULT_LOCATION = {
  latitude: -7.3396,
  longitude: 112.7376,
  areaName: 'Siwalankerto, Surabaya',
};

/**
 * Haversine distance in kilometers between two lat/lng points.
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const a1 = Number(lat1);
  const o1 = Number(lon1);
  const a2 = Number(lat2);
  const o2 = Number(lon2);

  if ([a1, o1, a2, o2].some((v) => Number.isNaN(v) || v === 0)) {
    return 1.2;
  }

  const R = 6371; // Earth radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(a2 - a1);
  const dLon = toRad(o2 - o1);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);

  const a =
    sinDLat * sinDLat +
    Math.cos(toRad(a1)) * Math.cos(toRad(a2)) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Resolve current device location with Capacitor Geolocation -> Web Geolocation -> Siwalankerto fallback.
 */
export async function getCurrentLocation() {
  try {
    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: false,
      timeout: 5000,
      maximumAge: 60000,
    });
    if (pos?.coords?.latitude && pos?.coords?.longitude) {
      return {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        areaName: inferSurabayaArea(pos.coords.latitude, pos.coords.longitude),
      };
    }
  } catch {
    // Fallback to browser geolocation
  }

  if (typeof navigator !== 'undefined' && navigator.geolocation) {
    try {
      const pos = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 4000,
          maximumAge: 60000,
        });
      });
      if (pos?.coords?.latitude && pos?.coords?.longitude) {
        return {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          areaName: inferSurabayaArea(pos.coords.latitude, pos.coords.longitude),
        };
      }
    } catch {
      // Fall through to default Siwalankerto coordinates
    }
  }

  return { ...DEFAULT_LOCATION };
}

function inferSurabayaArea(lat, lng) {
  const distToPetra = calculateDistanceKm(lat, lng, DEFAULT_LOCATION.latitude, DEFAULT_LOCATION.longitude);
  if (distToPetra <= 3) return 'Siwalankerto, Surabaya';
  if (distToPetra <= 15) return 'Surabaya';
  return 'Sekitar Lokasi Anda';
}
