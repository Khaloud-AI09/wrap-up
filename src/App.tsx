import React, { useMemo, useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { useWeather } from './hooks/useWeather';
import { computeLayerPrediction } from './utils/layerPredictor';
import { computeSurvivalAlerts } from './utils/survivalAlerts';
import { getWeatherCondition } from './utils/weatherCodes';
import { WinterScenery } from './components/WinterScenery';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { HeaderBar } from './components/HeaderBar';
import { HeroWeatherCard } from './components/HeroWeatherCard';
import { LayerOMeterCard } from './components/LayerOMeterCard';
import { SurvivalAlertsPanel } from './components/SurvivalAlertsPanel';
import { TemperatureCurveCard } from './components/TemperatureCurveCard';
import {
  ArcadeGameId,
  ArcadeModal,
  OfflineArcadeCard,
} from './components/OfflineArcadeCard';
import { WinterAssistantChat } from './components/WinterAssistantChat';
import { DashboardSkeleton } from './components/DashboardSkeleton';

export const App: React.FC = () => {
  const {
    location,
    weather,
    loading,
    isOffline,
    isCachedFallback,
    error,
    selectLocation,
    refresh,
  } = useWeather();

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeArcadeGame, setActiveArcadeGame] = useState<ArcadeGameId | null>(null);

  const layerPrediction = useMemo(
    () => (weather ? computeLayerPrediction(weather) : null),
    [weather]
  );

  const survivalAlerts = useMemo(
    () => (weather ? computeSurvivalAlerts(weather) : []),
    [weather]
  );

  const snowIntensity = useMemo(() => {
    if (!weather) return 'calm';
    const condition = getWeatherCondition(weather.current.weatherCode);
    return condition.isSnowing || weather.current.snowfall > 0 ? 'snowing' : 'calm';
  }, [weather]);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      {/* Fixed Editorial Mountain & Pine Silhouette Canvas */}
      <WinterScenery />

      {/* Lightweight GPU Snowfall Overlay */}
      <SnowfallCanvas intensity={snowIntensity} />

      {/* Foreground Glassmorphic Bento Dashboard */}
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-24 pt-4 sm:px-6 lg:px-8 lg:pt-6">
        <HeaderBar
          activeLocation={location}
          onSelectLocation={selectLocation}
          isOffline={isOffline}
          isCachedFallback={isCachedFallback}
          lastUpdatedIso={weather?.fetchedAt}
          loading={loading}
          onRefresh={refresh}
          alerts={survivalAlerts}
          isChatOpen={isChatOpen}
          onToggleChat={() => setIsChatOpen((prev) => !prev)}
        />

        <main className="mt-5 flex-1">
          {error && !weather ? (
            <div className="glass-card-strong mx-auto mt-10 max-w-lg rounded-3xl p-8 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <WifiOff className="h-6 w-6" />
              </div>
              <h1 className="text-lg font-extrabold text-[#0F172A]">
                Weather Telemetry Unavailable
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{error}</p>
              <button
                type="button"
                onClick={refresh}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Connection
              </button>
            </div>
          ) : loading && !weather ? (
            <DashboardSkeleton />
          ) : weather && layerPrediction ? (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Row 1: Hero Weather + Predictive Layer-O-Meter Centerpiece */}
              <div className="lg:col-span-5">
                <HeroWeatherCard weather={weather} />
              </div>
              <div className="lg:col-span-7">
                <LayerOMeterCard prediction={layerPrediction} />
              </div>

              {/* Row 2: 24h Curve + Live Survival Alerts */}
              <div className="lg:col-span-7 flex flex-col gap-5">
                <TemperatureCurveCard hourly={weather.hourly} />
                <OfflineArcadeCard onLaunchGame={setActiveArcadeGame} />
              </div>
              <div className="lg:col-span-5">
                <SurvivalAlertsPanel alerts={survivalAlerts} />
              </div>
            </div>
          ) : null}
        </main>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-medium text-slate-600/90">
          <span className="rounded-full bg-white/70 px-3 py-1 backdrop-blur-md">
            Wrap Up • Real-time Open-Meteo Telemetry &amp; Autonomous Layering
          </span>
          <span className="rounded-full bg-white/70 px-3 py-1 backdrop-blur-md">
            Offline-cached via localStorage
          </span>
        </footer>
      </div>

      {/* Offline Winter Arcade Modal */}
      <ArcadeModal
        initialGame={activeArcadeGame}
        onClose={() => setActiveArcadeGame(null)}
      />

      {/* Collapsible Floating AI Winter Assistant */}
      <WinterAssistantChat
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen((prev) => !prev)}
        weather={weather}
        prediction={layerPrediction}
        alerts={survivalAlerts}
      />
    </div>
  );
};

export default App;
