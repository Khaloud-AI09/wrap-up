import React from 'react';
import {
  AlertOctagon,
  BatteryWarning,
  CheckCircle,
  CloudSnow,
  ShieldAlert,
  Snowflake,
  Sun,
  Wind,
} from 'lucide-react';
import { AlertSeverity, SurvivalAlert } from '../types/weather';

interface SurvivalAlertsPanelProps {
  alerts: SurvivalAlert[];
}

function getSeverityStyles(severity: AlertSeverity): {
  container: string;
  badge: string;
} {
  switch (severity) {
    case 'critical':
      return {
        container: 'border-rose-200/90 bg-rose-50/75',
        badge: 'bg-rose-600 text-white',
      };
    case 'warning':
      return {
        container: 'border-amber-200/90 bg-amber-50/75',
        badge: 'bg-amber-500 text-white',
      };
    case 'positive':
      return {
        container: 'border-emerald-200/90 bg-emerald-50/75',
        badge: 'bg-emerald-600 text-white',
      };
    case 'info':
    default:
      return {
        container: 'border-sky-200/90 bg-sky-50/75',
        badge: 'bg-sky-600 text-white',
      };
  }
}

function renderAlertIcon(alert: SurvivalAlert) {
  switch (alert.category) {
    case 'ice':
      return <Snowflake className="h-4 w-4 text-rose-600" />;
    case 'pipes':
      return <AlertOctagon className="h-4 w-4 text-amber-600" />;
    case 'battery':
      return <BatteryWarning className="h-4 w-4 text-sky-700" />;
    case 'sun':
      return <Sun className="h-4 w-4 text-emerald-600" />;
    case 'wind':
      return <Wind className="h-4 w-4 text-amber-700" />;
    case 'snow':
      return <CloudSnow className="h-4 w-4 text-indigo-700" />;
    case 'clear':
    default:
      return <CheckCircle className="h-4 w-4 text-sky-600" />;
  }
}

export const SurvivalAlertsPanel: React.FC<SurvivalAlertsPanelProps> = ({ alerts }) => {
  return (
    <section
      aria-label="Live Survival Alerts"
      className="glass-card rounded-3xl p-6 flex flex-col transition hover:shadow-glass-hover"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-[#0F172A]">
              Live Survival Alerts
            </h2>
            <p className="text-xs text-slate-500">
              Threshold-triggered cold &amp; infrastructure advisories
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-900/5 px-2.5 py-1 font-mono text-[11px] font-bold text-slate-700">
          {alerts.length} Active
        </span>
      </div>

      <div className="mt-4 space-y-2.5">
        {alerts.map((alert) => {
          const styles = getSeverityStyles(alert.severity);
          return (
            <div
              key={alert.id}
              className={`rounded-2xl border p-3.5 transition ${styles.container}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 shadow-sm">
                    {renderAlertIcon(alert)}
                  </div>
                  <h3 className="text-xs font-extrabold text-[#0F172A] sm:text-sm">
                    {alert.title}
                  </h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${styles.badge}`}
                >
                  {alert.metricBadge}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                {alert.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
