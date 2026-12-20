import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Loader2,
  MapPin,
  MessageSquareText,
  Navigation,
  RefreshCw,
  Search,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { LocationOption, SurvivalAlert } from '../types/weather';
import { PRESET_LOCATIONS } from '../utils/constants';
import { searchCities } from '../services/weatherService';

interface HeaderBarProps {
  activeLocation: LocationOption;
  onSelectLocation: (loc: LocationOption) => void;
  isOffline: boolean;
  isCachedFallback: boolean;
  lastUpdatedIso?: string;
  loading: boolean;
  onRefresh: () => void;
  alerts: SurvivalAlert[];
  isChatOpen: boolean;
  onToggleChat: () => void;
}

function formatTimeHHMM(iso?: string): string {
  if (!iso) return '--:--';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--:--';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  activeLocation,
  onSelectLocation,
  isOffline,
  isCachedFallback,
  lastUpdatedIso,
  loading,
  onRefresh,
  alerts,
  isChatOpen,
  onToggleChat,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationOption[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [alertsOpen, setAlertsOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const alertsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
      if (alertsRef.current && !alertsRef.current.contains(e.target as Node)) {
        setAlertsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      setSearchError(null);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const results = await searchCities(trimmed, controller.signal);
        setSearchResults(results);
        setSearchOpen(true);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          setSearchError('City lookup unavailable offline.');
        }
      } finally {
        setSearching(false);
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setGeoLoading(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        onSelectLocation({
          id: `gps-${lat}-${lon}`,
          name: 'My Location',
          region: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
          latitude: lat,
          longitude: lon,
        });
        setGeoLoading(false);
      },
      (err) => {
        setGeoLoading(false);
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied.'
            : 'Unable to determine current coordinates.'
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const hazardAlertsCount = alerts.filter(
    (a) => a.severity === 'critical' || a.severity === 'warning'
  ).length;

  return (
    <header className="relative z-30 w-full">
      <div className="glass-card rounded-3xl px-4 py-3.5 sm:px-6">
        <div className="flex flex-col gap-3.5 xl:flex-row xl:items-center xl:justify-between">
          {/* Brand + Status Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* Minimalist Geometric Peak & Layer Logo Mark */}
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0F172A] text-white shadow-sm">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M12 4L20 18H4L12 4Z"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8.5 18L12 11.5L15.5 18"
                    stroke="#38BDF8"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold tracking-tight text-[#0F172A]">
                    Wrap Up
                  </span>
                  <span className="hidden rounded-full bg-slate-900/5 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-slate-600 sm:inline-block">
                    WINTER COMPANION
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Autonomous predictive layering &amp; cold survival
                </p>
              </div>
            </div>

            {/* Mobile quick actions */}
            <div className="flex items-center gap-2 xl:hidden">
              <StatusPill
                isOffline={isOffline}
                isCachedFallback={isCachedFallback}
                lastUpdatedIso={lastUpdatedIso}
                loading={loading}
                onRefresh={onRefresh}
              />
            </div>
          </div>

          {/* Location Switcher + City Search */}
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESET_LOCATIONS.map((preset) => {
                const isActive = activeLocation.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectLocation(preset)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-[#0F172A] text-white shadow-sm'
                        : 'bg-white/65 text-slate-700 hover:bg-white border border-white/80'
                    }`}
                  >
                    {preset.name}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={geoLoading}
                title="Use My Browser Location"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/85 bg-white/75 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white disabled:opacity-60"
              >
                {geoLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-600" />
                ) : (
                  <Navigation className="h-3.5 w-3.5 text-sky-600" />
                )}
                <span>Use My Location</span>
              </button>
            </div>

            {/* City Search Input */}
            <div ref={searchContainerRef} className="relative min-w-[210px] sm:w-56">
              <div className="flex items-center rounded-xl border border-white/85 bg-white/75 px-3 py-1.5 focus-within:border-slate-400 focus-within:bg-white transition">
                <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => {
                    if (searchResults.length > 0) setSearchOpen(true);
                  }}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search any city..."
                  aria-label="Search city"
                  className="ml-2 w-full bg-transparent text-xs font-medium text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                />
                {searching && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />
                )}
                {searchQuery && !searching && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                      setSearchOpen(false);
                    }}
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {searchOpen && (searchResults.length > 0 || searchError) && (
                <div className="glass-card-strong absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl p-1.5">
                  {searchError ? (
                    <p className="px-3 py-2 text-xs text-rose-600">{searchError}</p>
                  ) : (
                    searchResults.map((city) => (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => {
                          onSelectLocation(city);
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition hover:bg-slate-900/5"
                      >
                        <span className="flex items-center gap-2 font-semibold text-[#0F172A]">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          {city.name}
                        </span>
                        <span className="truncate pl-2 text-[11px] text-slate-500">
                          {[city.region, city.country].filter(Boolean).join(', ')}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Utilities: Status, Alerts Bell, AI Chat Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 xl:justify-end">
            <div className="hidden xl:flex">
              <StatusPill
                isOffline={isOffline}
                isCachedFallback={isCachedFallback}
                lastUpdatedIso={lastUpdatedIso}
                loading={loading}
                onRefresh={onRefresh}
              />
            </div>

            <div className="flex items-center gap-2">
              {/* Alert Bell */}
              <div ref={alertsRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAlertsOpen((o) => !o)}
                  aria-label="Toggle weather survival alerts"
                  className="glass-pill relative inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 transition hover:bg-white"
                >
                  <Bell className="h-4 w-4" />
                  {hazardAlertsCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 px-1 font-mono text-[10px] font-bold text-white">
                      {hazardAlertsCount}
                    </span>
                  )}
                </button>

                {alertsOpen && (
                  <div className="glass-card-strong absolute right-0 top-full z-50 mt-2 w-80 rounded-2xl p-3">
                    <div className="mb-2 flex items-center justify-between border-b border-slate-200/70 pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Active Advisories ({alerts.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setAlertsOpen(false)}
                        className="text-slate-400 hover:text-slate-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="max-h-64 space-y-2 overflow-y-auto thin-scrollbar">
                      {alerts.map((alert) => (
                        <div
                          key={alert.id}
                          className="rounded-xl border border-white/80 bg-white/60 p-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#0F172A]">
                              {alert.title}
                            </span>
                            <span className="font-mono text-[10px] font-semibold text-slate-600">
                              {alert.metricBadge}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] leading-snug text-slate-600">
                            {alert.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* AI Winter Assistant Toggle */}
              <button
                type="button"
                onClick={onToggleChat}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  isChatOpen
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-[#0F172A] text-white hover:bg-slate-800 shadow-sm'
                }`}
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                <span>AI Winter Assistant</span>
              </button>
            </div>
          </div>
        </div>

        {geoError && (
          <div className="mt-2 flex items-center justify-between rounded-xl bg-amber-50/90 px-3 py-1.5 text-xs text-amber-800">
            <span>{geoError}</span>
            <button
              type="button"
              onClick={() => setGeoError(null)}
              className="text-amber-700 hover:text-amber-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

interface StatusPillProps {
  isOffline: boolean;
  isCachedFallback: boolean;
  lastUpdatedIso?: string;
  loading: boolean;
  onRefresh: () => void;
}

const StatusPill: React.FC<StatusPillProps> = ({
  isOffline,
  isCachedFallback,
  lastUpdatedIso,
  loading,
  onRefresh,
}) => {
  const updatedTime = formatTimeHHMM(lastUpdatedIso);

  return (
    <div className="glass-pill inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold">
      {isOffline || isCachedFallback ? (
        <>
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          <WifiOff className="h-3.5 w-3.5 text-amber-600" />
          <span className="text-amber-900">
            Offline Mode • Cached {updatedTime !== '--:--' ? `(${updatedTime})` : ''}
          </span>
        </>
      ) : (
        <>
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <Wifi className="h-3.5 w-3.5 text-emerald-600" />
          <span className="text-slate-700">
            Live • Updated <span className="font-mono">{updatedTime}</span>
          </span>
        </>
      )}

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        title="Refresh live weather"
        aria-label="Refresh live weather"
        className="ml-0.5 rounded-lg p-1 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 disabled:opacity-50"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
      </button>
    </div>
  );
};
