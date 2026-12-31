'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  Clock,
  FastForward,
  Home,
  MapPin,
  Maximize2,
  Minimize2,
  Navigation,
  PackageCheck,
  Pause,
  PhoneCall,
  Play,
  RotateCcw,
  ShieldCheck,
  ThermometerSnowflake,
  X,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

export const CANCELLATION_REASONS = [
  'Ordered by mistake',
  'Doctor changed prescription',
  'Wrong delivery address',
  'Delivery is taking too long',
  'Found a better price / alternative',
  'Other',
] as const;

export interface CancelOrderModalProps {
  isOpen: boolean;
  orderId: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

export function CancelOrderModal({ isOpen, orderId, onClose, onConfirm }: CancelOrderModalProps) {
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [customNote, setCustomNote] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClose = () => {
    setSelectedReason('');
    setCustomNote('');
    setValidationError('');
    onClose();
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReason) {
      setValidationError('Please select a reason for cancelling this order.');
      return;
    }
    const trimmed = customNote.trim();
    if (selectedReason === 'Other' && trimmed.length < 5) {
      setValidationError('Please briefly explain your reason (at least 5 characters).');
      return;
    }
    const finalReason =
      selectedReason === 'Other'
        ? trimmed
        : trimmed
        ? `${selectedReason} — ${trimmed}`
        : selectedReason;

    setSelectedReason('');
    setCustomNote('');
    setValidationError('');
    onConfirm(finalReason);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-order-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm animate-backdrop-fade"
    >
      <form
        onSubmit={handleConfirm}
        className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl animate-modal-pop"
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close cancellation dialog"
          className="absolute top-4 right-4 z-10 cursor-pointer rounded-xl border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 flex items-start gap-3 pr-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <h3 id="cancel-order-title" className="text-lg font-extrabold text-slate-900">
              Cancel Order {orderId}?
            </h3>
            <p className="text-xs text-slate-600">
              Please select a valid reason before the rider reaches your doorstep.
            </p>
          </div>
        </div>

        <fieldset className="space-y-2">
          <legend className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            Cancellation Reason
          </legend>
          {CANCELLATION_REASONS.map((reason) => {
            const active = selectedReason === reason;
            return (
              <label
                key={reason}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'border-red-500 bg-red-50/70 text-red-900'
                    : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="cancel-reason"
                  value={reason}
                  checked={active}
                  onChange={() => {
                    setSelectedReason(reason);
                    setValidationError('');
                  }}
                  className="h-4 w-4 accent-red-600"
                />
                <span>{reason}</span>
              </label>
            );
          })}
        </fieldset>

        <div className="mt-4">
          <label
            htmlFor="cancel-order-note"
            className="mb-1 block text-xs font-bold text-slate-700"
          >
            {selectedReason === 'Other'
              ? 'Please specify your reason (required)'
              : 'Additional details (optional)'}
          </label>
          <textarea
            id="cancel-order-note"
            rows={2}
            value={customNote}
            onChange={(e) => {
              setCustomNote(e.target.value);
              if (validationError) setValidationError('');
            }}
            placeholder={
              selectedReason === 'Other'
                ? 'Tell us why you want to cancel...'
                : 'Any extra note for our team'
            }
            className="w-full rounded-xl border border-slate-300 bg-slate-50/80 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20"
          />
        </div>

        {validationError && (
          <p role="alert" className="mt-2 text-xs font-bold text-red-700">
            {validationError}
          </p>
        )}

        <div className="mt-5 flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleClose}
            className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
          >
            Keep Order
          </button>
          <button
            type="submit"
            className="flex-1 cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-red-700"
          >
            Confirm Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export interface ActiveOrderTrackingInfo {
  orderId: string;
  etaTime: string;
  etaMinutes?: number;
  total: number;
  itemCount: number;
  address?: string;
  coldChain?: boolean;
}

interface RoutePoint {
  x: number;
  y: number;
  lat: number;
  lng: number;
  street: string;
}

const ROUTE_WAYPOINTS: RoutePoint[] = [
  { x: 95, y: 315, lat: 28.5706, lng: 77.3261, street: 'Sector 18 Dark Store Hub' },
  { x: 175, y: 315, lat: 28.5721, lng: 77.3284, street: 'Sector 18 Main Rd' },
  { x: 245, y: 245, lat: 28.5744, lng: 77.3302, street: 'Atta Market Link Rd' },
  { x: 345, y: 245, lat: 28.5762, lng: 77.3328, street: 'Botanical Bypass' },
  { x: 420, y: 175, lat: 28.5785, lng: 77.3351, street: 'Sector 15 Ave' },
  { x: 540, y: 175, lat: 28.5799, lng: 77.3372, street: 'Emerald Heights Rd' },
  { x: 610, y: 115, lat: 28.5812, lng: 77.3385, street: 'Doorstep Drop Zone' },
];

const TOTAL_DISTANCE_KM = 1.8;

interface GoogleLatLngLiteral {
  lat: number;
  lng: number;
}

interface GoogleMapInstance {
  setZoom: (zoom: number) => void;
  getZoom: () => number | undefined;
  fitBounds: (bounds: GoogleLatLngBoundsInstance, padding?: number) => void;
}

interface GoogleLatLngBoundsInstance {
  extend: (point: GoogleLatLngLiteral) => void;
}

interface GoogleMarkerInstance {
  setPosition: (position: GoogleLatLngLiteral) => void;
  setIcon: (icon: unknown) => void;
  setMap: (map: GoogleMapInstance | null) => void;
}

interface GooglePolylineInstance {
  setPath: (path: GoogleLatLngLiteral[]) => void;
  setMap: (map: GoogleMapInstance | null) => void;
}

interface GoogleMapsNamespace {
  Map: new (el: HTMLElement, opts: Record<string, unknown>) => GoogleMapInstance;
  LatLngBounds: new () => GoogleLatLngBoundsInstance;
  Marker: new (opts: Record<string, unknown>) => GoogleMarkerInstance;
  Polyline: new (opts: Record<string, unknown>) => GooglePolylineInstance;
  SymbolPath: {
    CIRCLE: unknown;
    FORWARD_CLOSED_ARROW: unknown;
  };
}

declare global {
  interface Window {
    google?: {
      maps?: GoogleMapsNamespace;
    };
    gm_authFailure?: () => void;
  }
}

let googleMapsScriptPromise: Promise<GoogleMapsNamespace> | null = null;

function loadGoogleMapsApi(apiKey: string): Promise<GoogleMapsNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Maps can only load in a browser.'));
  }

  if (window.google?.maps) {
    return Promise.resolve(window.google.maps);
  }

  if (googleMapsScriptPromise) {
    return googleMapsScriptPromise;
  }

  googleMapsScriptPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-sasta-google-maps="true"]'
    );
    if (existingScript) {
      existingScript.addEventListener('load', () => {
        if (window.google?.maps) {
          resolve(window.google.maps);
        } else {
          reject(new Error('Google Maps API unavailable after load.'));
        }
      });
      existingScript.addEventListener('error', () => {
        googleMapsScriptPromise = null;
        reject(new Error('Failed to load Google Maps script.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
    script.async = true;
    script.defer = true;
    script.dataset.sastaGoogleMaps = 'true';
    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        googleMapsScriptPromise = null;
        reject(new Error('Google Maps API did not initialize.'));
      }
    };
    script.onerror = () => {
      googleMapsScriptPromise = null;
      reject(new Error('Failed to fetch Google Maps script.'));
    };
    document.head.appendChild(script);
  });

  return googleMapsScriptPromise;
}

function computeSegmentLengths(points: RoutePoint[]) {
  const lengths: number[] = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const len = Math.hypot(dx, dy);
    lengths.push(len);
    total += len;
  }
  return { lengths, total };
}

function interpolateRoute(points: RoutePoint[], progress: number) {
  const clamped = Math.max(0, Math.min(1, progress));
  const { lengths, total } = computeSegmentLengths(points);
  if (total === 0) {
    return {
      x: points[0].x,
      y: points[0].y,
      lat: points[0].lat,
      lng: points[0].lng,
      angleDeg: 0,
      compassHeading: 45,
      street: points[0].street,
      completedPoints: [points[0]],
    };
  }

  const targetDist = clamped * total;
  let accumulated = 0;
  const completedPoints: RoutePoint[] = [points[0]];

  for (let i = 0; i < lengths.length; i++) {
    const segLen = lengths[i];
    const start = points[i];
    const end = points[i + 1];

    if (accumulated + segLen >= targetDist || i === lengths.length - 1) {
      const localT = segLen > 0 ? Math.max(0, Math.min(1, (targetDist - accumulated) / segLen)) : 0;
      const x = start.x + (end.x - start.x) * localT;
      const y = start.y + (end.y - start.y) * localT;
      const lat = start.lat + (end.lat - start.lat) * localT;
      const lng = start.lng + (end.lng - start.lng) * localT;
      const angleDeg = (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI;
      const compassHeading =
        (Math.atan2(end.lng - start.lng, end.lat - start.lat) * 180) / Math.PI;
      completedPoints.push({
        x,
        y,
        lat,
        lng,
        street: localT > 0.5 ? end.street : start.street,
      });
      return {
        x,
        y,
        lat,
        lng,
        angleDeg,
        compassHeading,
        street: localT > 0.5 ? end.street : start.street,
        completedPoints,
      };
    }

    accumulated += segLen;
    completedPoints.push(end);
  }

  const last = points[points.length - 1];
  return {
    x: last.x,
    y: last.y,
    lat: last.lat,
    lng: last.lng,
    angleDeg: 0,
    compassHeading: 45,
    street: last.street,
    completedPoints: points,
  };
}

export interface LiveRiderMapProps {
  order: ActiveOrderTrackingInfo;
  onDismiss?: () => void;
  onCancelOrder?: (reason: string) => void;
  onDelivered?: () => void;
  isDelivered?: boolean;
  isModal?: boolean;
}

export default function LiveRiderMap({
  order,
  onDismiss,
  onCancelOrder,
  onDelivered,
  isDelivered: isDeliveredProp = false,
  isModal = false,
}: LiveRiderMapProps) {
  const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() || '';

  const [progress, setProgress] = useState(0.08);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 4>(1);
  const [zoom, setZoom] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [mapMode, setMapMode] = useState<'loading' | 'google' | 'fallback'>(
    googleMapsApiKey ? 'loading' : 'fallback'
  );

  const deliveredNotifiedRef = useRef(false);
  const onDeliveredRef = useRef(onDelivered);
  useEffect(() => {
    onDeliveredRef.current = onDelivered;
  }, [onDelivered]);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const googleMapRef = useRef<GoogleMapInstance | null>(null);
  const riderMarkerRef = useRef<GoogleMarkerInstance | null>(null);
  const completedLineRef = useRef<GooglePolylineInstance | null>(null);
  const googleMapsNsRef = useRef<GoogleMapsNamespace | null>(null);

  const totalEtaMinutes = order.etaMinutes ?? 12;

  useEffect(() => {
    if (progress >= 0.98 && !deliveredNotifiedRef.current) {
      deliveredNotifiedRef.current = true;
      onDeliveredRef.current?.();
    }
  }, [progress]);

  const isOrderDelivered = isDeliveredProp || progress >= 0.98;
  const canCancel = Boolean(onCancelOrder) && !isOrderDelivered;

  useEffect(() => {
    if (!isPlaying || progress >= 1) return;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const step = 0.004 * speedMultiplier;
        const next = prev + step;
        return next >= 1 ? 1 : next;
      });
    }, 150);

    return () => window.clearInterval(timer);
  }, [isPlaying, speedMultiplier, progress]);

  const riderState = useMemo(() => interpolateRoute(ROUTE_WAYPOINTS, progress), [progress]);

  // Initialize Google Maps when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is configured
  useEffect(() => {
    if (!googleMapsApiKey || !mapContainerRef.current) {
      return;
    }

    let isCancelled = false;
    const prevAuthFailure = window.gm_authFailure;
    window.gm_authFailure = () => {
      if (!isCancelled) {
        setMapMode('fallback');
      }
      if (typeof prevAuthFailure === 'function') {
        prevAuthFailure();
      }
    };

    const markersToCleanup: GoogleMarkerInstance[] = [];
    const linesToCleanup: GooglePolylineInstance[] = [];

    loadGoogleMapsApi(googleMapsApiKey)
      .then((gmaps) => {
        if (isCancelled || !mapContainerRef.current) return;

        googleMapsNsRef.current = gmaps;

        const map = new gmaps.Map(mapContainerRef.current, {
          center: { lat: 28.5762, lng: 77.3324 },
          zoom: 15,
          disableDefaultUI: true,
          gestureHandling: 'cooperative',
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'off' }],
            },
          ],
        });
        googleMapRef.current = map;

        const bounds = new gmaps.LatLngBounds();
        const routePath = ROUTE_WAYPOINTS.map((p) => {
          const coord = { lat: p.lat, lng: p.lng };
          bounds.extend(coord);
          return coord;
        });
        map.fitBounds(bounds, 48);

        const plannedLine = new gmaps.Polyline({
          path: routePath,
          strokeColor: '#64748b',
          strokeOpacity: 0.55,
          strokeWeight: 4,
          map,
        });
        linesToCleanup.push(plannedLine);

        const completedLine = new gmaps.Polyline({
          path: routePath.slice(0, 2),
          strokeColor: '#059669',
          strokeOpacity: 0.95,
          strokeWeight: 6,
          map,
        });
        completedLineRef.current = completedLine;
        linesToCleanup.push(completedLine);

        const hubMarker = new gmaps.Marker({
          position: routePath[0],
          map,
          title: 'Sector 18 Dark Store Hub',
          icon: {
            path: gmaps.SymbolPath.CIRCLE,
            scale: 9,
            fillColor: '#065f46',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 3,
          },
        });
        markersToCleanup.push(hubMarker);

        const destMarker = new gmaps.Marker({
          position: routePath[routePath.length - 1],
          map,
          title: order.address || 'Your Doorstep',
          icon: {
            path: gmaps.SymbolPath.CIRCLE,
            scale: 9,
            fillColor: '#dc2626',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 3,
          },
        });
        markersToCleanup.push(destMarker);

        const riderMarker = new gmaps.Marker({
          position: routePath[0],
          map,
          title: 'Vikram Singh • Emergency Express Rider',
          icon: {
            path: gmaps.SymbolPath.FORWARD_CLOSED_ARROW,
            scale: 6.5,
            fillColor: '#059669',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
            rotation: 45,
          },
        });
        riderMarkerRef.current = riderMarker;
        markersToCleanup.push(riderMarker);

        setMapMode('google');
      })
      .catch(() => {
        if (!isCancelled) {
          setMapMode('fallback');
        }
      });

    return () => {
      isCancelled = true;
      window.gm_authFailure = prevAuthFailure;
      markersToCleanup.forEach((m) => m.setMap(null));
      linesToCleanup.forEach((l) => l.setMap(null));
      googleMapRef.current = null;
      riderMarkerRef.current = null;
      completedLineRef.current = null;
    };
  }, [googleMapsApiKey, order.address]);

  // Update Google Maps live rider position & completed polyline as progress changes
  useEffect(() => {
    if (mapMode !== 'google') return;
    const gmaps = googleMapsNsRef.current;

    if (riderMarkerRef.current && gmaps) {
      riderMarkerRef.current.setPosition({ lat: riderState.lat, lng: riderState.lng });
      riderMarkerRef.current.setIcon({
        path: gmaps.SymbolPath.FORWARD_CLOSED_ARROW,
        scale: 6.5,
        fillColor: '#059669',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 2,
        rotation: riderState.compassHeading,
      });
    }

    if (completedLineRef.current) {
      completedLineRef.current.setPath(
        riderState.completedPoints.map((p) => ({ lat: p.lat, lng: p.lng }))
      );
    }
  }, [mapMode, riderState]);

  const handleZoomIn = () => {
    if (mapMode === 'google' && googleMapRef.current) {
      const current = googleMapRef.current.getZoom() ?? 15;
      googleMapRef.current.setZoom(Math.min(19, current + 1));
      return;
    }
    setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))));
  };

  const handleZoomOut = () => {
    if (mapMode === 'google' && googleMapRef.current) {
      const current = googleMapRef.current.getZoom() ?? 15;
      googleMapRef.current.setZoom(Math.max(12, current - 1));
      return;
    }
    setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))));
  };

  const remainingFraction = Math.max(0, 1 - progress);
  const remainingKm = (TOTAL_DISTANCE_KM * remainingFraction).toFixed(2);
  const remainingSeconds = Math.ceil(totalEtaMinutes * 60 * remainingFraction);
  const remMins = Math.floor(remainingSeconds / 60);
  const remSecs = remainingSeconds % 60;

  const fullPathD = useMemo(
    () => ROUTE_WAYPOINTS.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' '),
    []
  );

  const completedPathD = useMemo(
    () => riderState.completedPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' '),
    [riderState.completedPoints]
  );

  const currentStage =
    progress >= 0.98 ? 3 : progress >= 0.25 ? 2 : progress >= 0.08 ? 1 : 0;

  const stages = [
    { label: 'Pharmacist Verified', icon: ShieldCheck },
    { label: 'Cold-Box Sealed', icon: PackageCheck },
    { label: 'Rider En Route', icon: Bike },
    { label: 'At Doorstep', icon: Home },
  ];

  const handleRestart = () => {
    setProgress(0.05);
    setIsPlaying(true);
  };

  const deliveryAddress = order.address || 'Your delivery address';

  return (
    <div className="bg-white rounded-3xl border border-emerald-200/80 shadow-lg overflow-hidden">
      {/* Top Status Strip */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 text-white px-5 sm:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
            </span>
            Live GPS Rider Map • Order {order.orderId}
          </div>
          <h3 className="text-lg sm:text-xl font-black tracking-tight">
            {progress >= 0.98
              ? 'Rider Has Arrived at Your Doorstep!'
              : `Arriving in ${remMins}m ${remSecs.toString().padStart(2, '0')}s (ETA ${order.etaTime})`}
          </h3>
          <p className="text-xs text-emerald-100/90">
            {order.itemCount} item(s) • ₹{order.total} Paid • Delivering to{' '}
            <span className="font-semibold text-white">{deliveryAddress}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold border border-white/15 cursor-pointer"
          >
            {isPlaying && progress < 1 ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying && progress < 1 ? 'Pause' : 'Resume'}</span>
          </button>

          <button
            type="button"
            onClick={() => setSpeedMultiplier((s) => (s === 1 ? 4 : 1))}
            className={`btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              speedMultiplier === 4
                ? 'bg-amber-400 text-slate-950 border-amber-300'
                : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
            }`}
          >
            <FastForward className="w-3.5 h-3.5" />
            <span>{speedMultiplier}× Speed</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            title="Replay delivery route"
            className="btn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold border border-white/15 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Replay</span>
          </button>

          {!isModal && (
            <button
              type="button"
              onClick={() => setIsExpanded((e) => !e)}
              title={isExpanded ? 'Compact map' : 'Expand map'}
              className="btn-press p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 cursor-pointer"
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}

          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Close live rider tracker"
              className="btn-press inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-xs font-bold border border-emerald-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>{isModal ? 'Close' : 'Dismiss'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Map + Telemetry Grid */}
      <div className="grid lg:grid-cols-12">
        {/* Interactive Map Canvas (Google Maps API when configured, fallback vector map otherwise) */}
        <div className="lg:col-span-8 relative bg-slate-100 overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-200">
          <div
            className={`relative w-full transition-all duration-300 ${
              isExpanded ? 'h-[440px] sm:h-[500px]' : 'h-[310px] sm:h-[360px]'
            }`}
          >
            {/* Google Maps Container */}
            {googleMapsApiKey && (
              <div
                ref={mapContainerRef}
                className={`w-full h-full ${mapMode === 'fallback' ? 'hidden' : 'block'}`}
              />
            )}

            {/* Loading state while Google Maps script initializes */}
            {mapMode === 'loading' && (
              <div className="absolute inset-0 bg-slate-100/90 flex flex-col items-center justify-center gap-2 z-10">
                <div className="w-8 h-8 rounded-full border-3 border-emerald-600 border-t-transparent animate-spin" />
                <p className="text-xs font-bold text-slate-600">Loading Google Maps live route...</p>
              </div>
            )}

            {/* Fallback Vector Map when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not set or auth fails */}
            {mapMode === 'fallback' && (
              <svg
                viewBox="0 0 700 400"
                preserveAspectRatio="xMidYMid slice"
                className="w-full h-full select-none transition-transform duration-300 ease-out"
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                role="img"
                aria-label="Live rider delivery route map from Sector 18 Hub to your doorstep"
              >
                <defs>
                  <pattern id="cityGrid" width="35" height="35" patternUnits="userSpaceOnUse">
                    <path d="M 35 0 L 0 0 0 35" fill="none" stroke="#e2e8f0" strokeWidth="1" />
                  </pattern>
                  <linearGradient id="routeCompletedGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#059669" />
                    <stop offset="100%" stopColor="#0d9488" />
                  </linearGradient>
                  <filter id="markerShadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.22" />
                  </filter>
                </defs>

                <rect width="700" height="400" fill="#f1f5f9" />
                <rect width="700" height="400" fill="url(#cityGrid)" />

                <rect x="35" y="40" width="130" height="90" rx="18" fill="#dcfce7" stroke="#bbf7d0" />
                <text x="100" y="90" textAnchor="middle" fill="#15803d" fontSize="10" fontWeight="700">
                  Sector 16 Park
                </text>

                <rect x="460" y="255" width="165" height="95" rx="20" fill="#dcfce7" stroke="#bbf7d0" />
                <text x="542" y="306" textAnchor="middle" fill="#15803d" fontSize="10" fontWeight="700">
                  Botanical Garden
                </text>

                <rect x="200" y="55" width="110" height="65" rx="8" fill="#e2e8f0" opacity="0.7" />
                <rect x="335" y="55" width="115" height="65" rx="8" fill="#e2e8f0" opacity="0.7" />
                <rect x="475" y="55" width="85" height="65" rx="8" fill="#e2e8f0" opacity="0.7" />
                <rect x="210" y="280" width="120" height="75" rx="8" fill="#e2e8f0" opacity="0.7" />
                <rect x="355" y="280" width="80" height="75" rx="8" fill="#e2e8f0" opacity="0.7" />

                <path
                  d="M -20 190 Q 140 160, 260 195 T 550 185 T 730 165"
                  fill="none"
                  stroke="#bae6fd"
                  strokeWidth="16"
                  strokeLinecap="round"
                  opacity="0.7"
                />

                <path
                  d="M 40 315 L 650 315 M 40 245 L 650 245 M 40 175 L 650 175 M 40 115 L 650 115"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M 175 30 L 175 370 M 345 30 L 345 370 M 540 30 L 540 370 M 245 140 L 245 360 M 420 60 L 420 315"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="11"
                  strokeLinecap="round"
                />

                <text x="140" y="334" fill="#64748b" fontSize="9.5" fontWeight="700">
                  Sector 18 Main Rd
                </text>
                <text x="295" y="263" fill="#64748b" fontSize="9.5" fontWeight="700">
                  Botanical Bypass
                </text>
                <text x="480" y="193" fill="#64748b" fontSize="9.5" fontWeight="700">
                  Emerald Heights Rd
                </text>
                <text x="345" y="145" textAnchor="middle" fill="#0284c7" fontSize="9" fontWeight="700">
                  Shahdara Link Canal
                </text>

                <path
                  d={fullPathD}
                  fill="none"
                  stroke="#cbd5e1"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={fullPathD}
                  fill="none"
                  stroke="#64748b"
                  strokeWidth="4"
                  strokeDasharray="8 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d={completedPathD}
                  fill="none"
                  stroke="url(#routeCompletedGrad)"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <g transform="translate(95, 315)" filter="url(#markerShadow)">
                  <circle r="15" fill="#065f46" stroke="#ffffff" strokeWidth="3" />
                  <text y="4" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="900">
                    RX
                  </text>
                </g>
                <g transform="translate(95, 344)">
                  <rect x="-56" y="-9" width="112" height="18" rx="6" fill="#0f172a" opacity="0.88" />
                  <text y="3" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">
                    Sector 18 Hub
                  </text>
                </g>

                <g transform="translate(610, 115)">
                  <circle r="22" fill="#ef4444" opacity="0.18">
                    <animate attributeName="r" values="14;26;14" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.35;0.05;0.35" dur="2s" repeatCount="indefinite" />
                  </circle>
                  <g filter="url(#markerShadow)">
                    <circle r="14" fill="#dc2626" stroke="#ffffff" strokeWidth="3" />
                    <path d="M -5 1 L 0 -5 L 5 1 V 5 H 2 V 2 H -2 V 5 H -5 Z" fill="#ffffff" />
                  </g>
                </g>
                <g transform="translate(610, 86)">
                  <rect x="-50" y="-9" width="100" height="18" rx="6" fill="#991b1b" opacity="0.92" />
                  <text y="3" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">
                    Your Doorstep
                  </text>
                </g>

                <g transform={`translate(${riderState.x}, ${riderState.y})`}>
                  <circle r="24" fill="#10b981" opacity="0.25">
                    <animate attributeName="r" values="16;28;16" dur="1.4s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.4;0.05;0.4" dur="1.4s" repeatCount="indefinite" />
                  </circle>
                  <g transform={`rotate(${riderState.angleDeg})`} filter="url(#markerShadow)">
                    <circle r="15" fill="#059669" stroke="#ffffff" strokeWidth="3" />
                    <polygon points="8,0 -5,-6 -2,0 -5,6" fill="#ffffff" />
                  </g>
                  <g transform="translate(0, -28)">
                    <rect x="-58" y="-11" width="116" height="20" rx="10" fill="#ffffff" stroke="#10b981" strokeWidth="1.5" />
                    <text y="2" textAnchor="middle" fill="#065f46" fontSize="9.5" fontWeight="800">
                      {progress >= 0.98 ? 'Arrived!' : `Vikram • ${remainingKm} km`}
                    </text>
                  </g>
                </g>
              </svg>
            )}

            {/* Top-Left Live Street Overlay */}
            <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2 pointer-events-none z-20">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 backdrop-blur-sm border border-slate-200 shadow-xs text-[11px] font-bold text-slate-800">
                <Navigation className="w-3.5 h-3.5 text-emerald-600" />
                On {riderState.street}
              </span>
              {order.coldChain && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-50/95 border border-blue-200 shadow-xs text-[11px] font-bold text-blue-800">
                  <ThermometerSnowflake className="w-3.5 h-3.5" />
                  Cold-Box: 4.2°C
                </span>
              )}
              {mapMode === 'fallback' && !googleMapsApiKey && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50/95 border border-amber-200 shadow-xs text-[10px] font-bold text-amber-900">
                  Set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in .env.local for live Google Maps
                </span>
              )}
            </div>

            {/* Bottom-Right Map Zoom Controls */}
            <div className="absolute bottom-3 right-3 flex flex-col gap-1.5 z-20">
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label="Zoom in map"
                className="btn-press p-2 rounded-xl bg-white/95 hover:bg-white text-slate-700 border border-slate-200 shadow-sm cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                aria-label="Zoom out map"
                className="btn-press p-2 rounded-xl bg-white/95 hover:bg-white text-slate-700 border border-slate-200 shadow-sm cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
            </div>

            {/* Bottom-Left Distance Pill */}
            <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl bg-slate-900/90 text-white text-[11px] font-bold shadow-sm flex items-center gap-2 z-20">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>{remainingKm} km left</span>
              <span className="text-slate-400">•</span>
              <span className="text-emerald-300">{Math.round(progress * 100)}% Complete</span>
            </div>
          </div>
        </div>

        {/* Right Column: Live Rider Info & Stage Timeline */}
        <div className="lg:col-span-4 p-5 sm:p-6 bg-slate-50/70 flex flex-col justify-between gap-5">
          {/* Rider Profile Card */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
                  <Bike className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-sm font-black text-slate-900">Vikram Singh</h4>
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200">
                      4.9 ★
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">
                    EV Express Scooter • DL-03-EV-4821
                  </p>
                </div>
              </div>

              <a
                href="tel:18008907278"
                className="btn-press inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call</span>
              </a>
            </div>

            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Delivery Handover OTP
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 font-black tracking-widest border border-emerald-200">
                4829
              </span>
            </div>
          </div>

          {/* 4-Stage Delivery Progress */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>Live Dispatch Stages</span>
              <span className="text-emerald-700">{Math.round(progress * 100)}%</span>
            </div>

            <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-all duration-150"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>

            <div className="space-y-2.5 pt-1">
              {stages.map((stage, idx) => {
                const Icon = stage.icon;
                const isDone = idx < currentStage || (idx === 3 && progress >= 0.98);
                const isCurrent = idx === currentStage && !(idx === 3 && progress >= 0.98);

                return (
                  <div
                    key={stage.label}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition ${
                      isDone
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : isCurrent
                        ? 'bg-white border-emerald-400 text-slate-900 shadow-xs'
                        : 'bg-white/60 border-slate-200/70 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon
                        className={`w-4 h-4 ${
                          isDone || isCurrent ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      />
                      <span className="font-bold">{stage.label}</span>
                    </div>
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : isCurrent ? (
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                        Active
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold">Pending</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cancel Order (available only before arrival at destination) */}
          {onCancelOrder && (
            <div className="pt-2 border-t border-slate-200">
              {canCancel ? (
                <button
                  type="button"
                  onClick={() => setIsCancelOpen(true)}
                  className="btn-press flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100 hover:border-red-300"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Cancel Order</span>
                </button>
              ) : (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Delivered — Cancellation closed</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {onCancelOrder && (
        <CancelOrderModal
          isOpen={isCancelOpen && canCancel}
          orderId={order.orderId}
          onClose={() => setIsCancelOpen(false)}
          onConfirm={(reason) => {
            setIsCancelOpen(false);
            setIsPlaying(false);
            onCancelOrder(reason);
          }}
        />
      )}
    </div>
  );
}
