import { GoogleGenAI } from '@google/genai';
import {
  ChatMessage,
  LayerPrediction,
  SurvivalAlert,
  WeatherData,
} from '../types/weather';
import { getChillaiKalanStatus } from '../utils/chillaiKalan';
import { getWeatherCondition } from '../utils/weatherCodes';

export function isGeminiConfigured(): boolean {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  return typeof key === 'string' && key.trim().length > 0;
}

export function buildWinterSystemInstruction(
  weather: WeatherData | null,
  prediction: LayerPrediction | null,
  alerts: SurvivalAlert[]
): string {
  const chillai = getChillaiKalanStatus();

  if (!weather || !prediction) {
    return [
      'You are the Wrap Up AI Winter Assistant, an expert winter survival and cold-weather preparedness advisor calibrated for harsh Himalayan winters such as Kashmir Chillai Kalan.',
      `Current winter phase: ${chillai.phaseName} (${chillai.detail}).`,
      'Live weather telemetry is currently loading or unavailable. Give practical, safety-first cold-weather advice and note that live readings are pending.',
    ].join('\n');
  }

  const condition = getWeatherCondition(weather.current.weatherCode);
  const next6hSummary = weather.hourly
    .slice(0, 6)
    .map(
      (h) =>
        `${h.hourLabel}: ${h.temperature.toFixed(1)}°C (feels ${h.apparentTemperature.toFixed(1)}°C), wind ${h.windSpeed.toFixed(0)} km/h, precip ${h.precipitationProbability}%`
    )
    .join(' | ');

  const itemsSummary = prediction.items
    .map((item) => `- ${item.name} (${item.category}): ${item.reason}`)
    .join('\n');

  const alertsSummary = alerts
    .map((a) => `- [${a.severity.toUpperCase()}] ${a.title} (${a.metricBadge}): ${a.description}`)
    .join('\n');

  return [
    'You are the Wrap Up AI Winter Assistant — a concise, practical, safety-first winter survival & layering advisor.',
    'Always ground your answers directly in the live weather telemetry and predictive Layer-O-Meter context provided below.',
    'Be direct, crisp, and actionable (2–4 short paragraphs or bullet points). Include concrete numbers (temperatures, wind speed, hours) when answering commute, pipe-freeze, hiking, or layering questions.',
    '',
    '=== LIVE TELEMETRY CONTEXT ===',
    `Location: ${weather.location.name}${weather.location.region ? `, ${weather.location.region}` : ''} (${weather.location.latitude.toFixed(2)}°N, ${weather.location.longitude.toFixed(2)}°E)`,
    `Season Index: ${chillai.badgeText} — ${chillai.detail}`,
    `Condition: ${condition.label}`,
    `Current Temperature: ${weather.current.temperature.toFixed(1)}°C (Feels Like: ${weather.current.apparentTemperature.toFixed(1)}°C)`,
    `Wind Speed: ${weather.current.windSpeed.toFixed(1)} km/h | Humidity: ${weather.current.humidity}% | Snowfall: ${weather.current.snowfall.toFixed(1)} cm/h`,
    `Upcoming 6-Hour Forecast: ${next6hSummary}`,
    '',
    `=== LAYER-O-METER PREDICTION ===`,
    `Level ${prediction.level}/5 (${prediction.title}) — ${prediction.summaryCountText}`,
    `Trigger: ${prediction.triggerReason}`,
    `Recommended Gear:\n${itemsSummary}`,
    '',
    `=== ACTIVE SURVIVAL ALERTS ===`,
    alertsSummary || 'None',
  ].join('\n');
}

export async function askWinterAssistant(
  userPrompt: string,
  history: ChatMessage[],
  weather: WeatherData | null,
  prediction: LayerPrediction | null,
  alerts: SurvivalAlert[]
): Promise<string> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }

  const ai = new GoogleGenAI({ apiKey });
  const systemInstruction = buildWinterSystemInstruction(weather, prediction, alerts);

  const recentHistory = history
    .filter((m) => !m.isError)
    .slice(-8)
    .map((m) => ({
      role: m.role === 'user' ? ('user' as const) : ('model' as const),
      parts: [{ text: m.text }],
    }));

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
      ...recentHistory,
      {
        role: 'user',
        parts: [{ text: userPrompt }],
      },
    ],
    config: {
      systemInstruction,
      temperature: 0.35,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('Empty response received from Gemini.');
  }
  return text;
}
