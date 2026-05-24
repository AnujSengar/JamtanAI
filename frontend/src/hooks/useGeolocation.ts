import { useCallback, useEffect, useState } from 'react';

export interface GeoPosition {
  lat: number;
  lon: number;
}

type GeoStatus = 'idle' | 'loading' | 'ready' | 'denied' | 'error';

// Mock location for Niamey (development/testing)
const MOCK_POSITION: GeoPosition = {
  lat: 13.5116,
  lon: 2.1257,
};

export function useGeolocation() {
  const [status, setStatus] = useState<GeoStatus>('idle');
  const [position, setPosition] = useState<GeoPosition | null>(null);
  const [error, setError] = useState<string | null>(null);

  const request = useCallback(() => {
    if (!navigator.geolocation) {
      setStatus('error');
      setError('Geolocation is not supported by this browser.');
      return;
    }
    setStatus('loading');
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setStatus('ready');
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          // Fallback to mock location for development/testing
          console.warn('Location permission denied. Using mock location (Niamey center).');
          setPosition(MOCK_POSITION);
          setStatus('ready');
          setError(null);
        } else {
          setStatus('error');
          setError(err.message || 'Unable to retrieve location.');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  }, []);

  useEffect(() => {
    request();
  }, [request]);

  return { status, position, error, request };
}
