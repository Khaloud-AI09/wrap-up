export interface ChillaiStatus {
  badgeText: string;
  phaseName: string;
  detail: string;
  progressPercent: number;
  isActiveChillaiKalan: boolean;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function diffDays(a: Date, b: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / msPerDay);
}

/**
 * Computes Kashmir's traditional 70-day winter period:
 * - Chillai Kalan: Dec 21 - Jan 29 (40 days)
 * - Chillai Khurd: Jan 30 - Feb 18 (20 days)
 * - Chillai Bacha: Feb 19 - Feb 28/29 (10 days)
 */
export function getChillaiKalanStatus(now: Date = new Date()): ChillaiStatus {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed
  const day = now.getDate();

  // Dec 21 - Dec 31
  if (month === 11 && day >= 21) {
    const kalanStart = new Date(year, 11, 21);
    const currentDay = diffDays(kalanStart, now) + 1;
    return {
      badgeText: `Chillai Kalan • Day ${currentDay}/40`,
      phaseName: 'Chillai Kalan',
      detail: 'Peak 40-day harsh Kashmir freeze (Dec 21 – Jan 29)',
      progressPercent: Math.min(100, Math.round((currentDay / 40) * 100)),
      isActiveChillaiKalan: true,
    };
  }

  // Jan 1 - Jan 29
  if (month === 0 && day <= 29) {
    const kalanStart = new Date(year - 1, 11, 21);
    const currentDay = diffDays(kalanStart, now) + 1;
    return {
      badgeText: `Chillai Kalan • Day ${currentDay}/40`,
      phaseName: 'Chillai Kalan',
      detail: 'Peak 40-day harsh Kashmir freeze (Dec 21 – Jan 29)',
      progressPercent: Math.min(100, Math.round((currentDay / 40) * 100)),
      isActiveChillaiKalan: true,
    };
  }

  // Jan 30 - Feb 18 (Chillai Khurd)
  if ((month === 0 && day >= 30) || (month === 1 && day <= 18)) {
    const khurdStart = new Date(year, 0, 30);
    const currentDay = diffDays(khurdStart, now) + 1;
    return {
      badgeText: `Chillai Khurd • Day ${currentDay}/20`,
      phaseName: 'Chillai Khurd',
      detail: '20-day secondary cold phase (Jan 30 – Feb 18)',
      progressPercent: Math.min(100, Math.round((currentDay / 20) * 100)),
      isActiveChillaiKalan: false,
    };
  }

  // Feb 19 - Feb 29 (Chillai Bacha)
  if (month === 1 && day >= 19) {
    const bachaStart = new Date(year, 1, 19);
    const currentDay = diffDays(bachaStart, now) + 1;
    return {
      badgeText: `Chillai Bacha • Day ${currentDay}/10`,
      phaseName: 'Chillai Bacha',
      detail: '10-day late winter phase (Feb 19 – End of Feb)',
      progressPercent: Math.min(100, Math.round((currentDay / 10) * 100)),
      isActiveChillaiKalan: false,
    };
  }

  // Dec 1 - Dec 20 countdown
  const nextKalan = new Date(year, 11, 21);
  if (now < nextKalan) {
    const daysUntil = diffDays(now, nextKalan);
    if (daysUntil <= 30) {
      return {
        badgeText: `Chillai Kalan in ${daysUntil}d`,
        phaseName: 'Pre-Chillai Kalan',
        detail: `Peak 40-day freeze begins Dec 21 (${daysUntil} day${daysUntil === 1 ? '' : 's'} left)`,
        progressPercent: Math.max(5, Math.round(((30 - daysUntil) / 30) * 100)),
        isActiveChillaiKalan: false,
      };
    }
  }

  return {
    badgeText: 'Chillai Kalan Index',
    phaseName: 'Winter Readiness',
    detail: 'Calibrated for Kashmir Chillai Kalan conditions',
    progressPercent: 100,
    isActiveChillaiKalan: false,
  };
}
