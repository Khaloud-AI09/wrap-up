import { ClothingItem, LayerLevel, LayerPrediction, WeatherData } from '../types/weather';

interface LevelMetadata {
  title: string;
  recommendedLayersCount: number;
}

const LEVEL_META: Record<LayerLevel, LevelMetadata> = {
  1: { title: 'Light Crisp Layering', recommendedLayersCount: 1 },
  2: { title: 'Brisk Chilly Protection', recommendedLayersCount: 2 },
  3: { title: 'Cold Weather Insulation', recommendedLayersCount: 3 },
  4: { title: 'Harsh Freeze Defense', recommendedLayersCount: 4 },
  5: { title: 'Sub-Zero Survival Armor', recommendedLayersCount: 5 },
};

/**
 * Autonomous, read-only predictive engine that calculates layering requirements
 * from live telemetry + the upcoming 6-hour forecast window.
 */
export function computeLayerPrediction(weather: WeatherData): LayerPrediction {
  const { current, hourly } = weather;
  const next6h = hourly.slice(0, 6);

  const effectiveTemps6h = [
    current.apparentTemperature,
    ...next6h.map((h) => h.apparentTemperature),
  ];
  const rawTemps6h = [current.temperature, ...next6h.map((h) => h.temperature)];
  const winds6h = [current.windSpeed, ...next6h.map((h) => h.windSpeed)];
  const maxPrecip6h = Math.max(0, ...next6h.map((h) => h.precipitationProbability));

  const minEffectiveTemp6h = Math.min(...effectiveTemps6h);
  const minRawTemp6h = Math.min(...rawTemps6h);
  const maxWind6h = Math.max(...winds6h);
  const tempDrop6h = Math.max(0, Number((current.temperature - minRawTemp6h).toFixed(1)));

  const isSnowingOrWet = current.snowfall > 0 || maxPrecip6h >= 50;
  const isDampCold = current.temperature <= 5 && current.humidity >= 78;

  // Compute thermal stress score: lower effective temp + dampness/snow penalty
  let thermalIndex = minEffectiveTemp6h;
  if (isDampCold) thermalIndex -= 1.5;
  if (isSnowingOrWet && current.temperature <= 3) thermalIndex -= 1.5;
  if (maxWind6h >= 20) thermalIndex -= 1.0;

  let level: LayerLevel = 1;
  if (thermalIndex < -7) {
    level = 5;
  } else if (thermalIndex < -1) {
    level = 4;
  } else if (thermalIndex < 5) {
    level = 3;
  } else if (thermalIndex < 12) {
    level = 2;
  } else {
    level = 1;
  }

  const meta = LEVEL_META[level];
  const items: ClothingItem[] = [];

  // 1. Base Layer
  if (level >= 4) {
    items.push({
      id: 'base-heavy',
      name: 'Heavyweight Merino / Thermal Base Layer',
      category: 'Base',
      reason: `Retains core heat down to ${minEffectiveTemp6h.toFixed(0)}°C while wicking moisture away.`,
      iconName: 'shirt',
    });
  } else if (level === 3) {
    items.push({
      id: 'base-mid',
      name: 'Moisture-Wicking Thermal Base Layer',
      category: 'Base',
      reason: isDampCold
        ? `High ${current.humidity}% humidity chills skin fast; synthetic/merino prevents damp heat loss.`
        : 'Locks in steady core warmth beneath outer layers without bulk.',
      iconName: 'shirt',
    });
  } else if (level === 2) {
    items.push({
      id: 'base-light',
      name: 'Breathable Long-Sleeve Cotton-Merino Tee',
      category: 'Base',
      reason: 'Light next-to-skin insulation suitable for cool air without overheating.',
      iconName: 'shirt',
    });
  } else {
    items.push({
      id: 'base-minimal',
      name: 'Breathable Everyday Base Shirt',
      category: 'Base',
      reason: `Mild ${current.temperature.toFixed(0)}°C air requires minimal thermal retention.`,
      iconName: 'shirt',
    });
  }

  // 2. Mid Layer
  if (level >= 4) {
    items.push({
      id: 'mid-heavy',
      name: 'High-Loft Fleece or Heavy Wool Pullover',
      category: 'Mid',
      reason:
        tempDrop6h >= 2.5
          ? `Traps dead-air insulation as temperatures drop ${tempDrop6h.toFixed(1)}°C over the next 6h.`
          : 'Creates a thick thermal air pocket critical for sub-zero Chillai conditions.',
      iconName: 'layers',
    });
  } else if (level === 3) {
    items.push({
      id: 'mid-fleece',
      name: 'Medium Fleece / Wool Sweater',
      category: 'Mid',
      reason: `Balances warmth as feels-like dips to ${minEffectiveTemp6h.toFixed(1)}°C in the next 6 hours.`,
      iconName: 'layers',
    });
  } else if (level === 2) {
    items.push({
      id: 'mid-light',
      name: 'Light Knit Sweater or Zip Fleece',
      category: 'Mid',
      reason: 'Easy insulating layer to buffer crisp breezes and shaded streets.',
      iconName: 'layers',
    });
  }

  // 3. Outer Shell / Pheran
  if (level === 5) {
    items.push({
      id: 'outer-expedition',
      name: 'Heavy Insulated Parka or Wool Pheran + Wind Shell',
      category: 'Outer',
      reason: `${maxWind6h.toFixed(0)} km/h wind + extreme cold demands full windproof, high-fill insulation.`,
      iconName: 'shield',
    });
  } else if (level === 4) {
    items.push({
      id: 'outer-insulated',
      name: isSnowingOrWet
        ? 'Waterproof Insulated Jacket + Windproof Shell'
        : 'Windproof Insulated Down Jacket or Traditional Wool Pheran',
      category: 'Outer',
      reason: isSnowingOrWet
        ? 'Repels wet snow/sleeting moisture while blocking convective wind chill.'
        : `Blocks ${maxWind6h.toFixed(0)} km/h gusts from stripping trapped body heat.`,
      iconName: 'shield',
    });
  } else if (level === 3) {
    items.push({
      id: 'outer-shell',
      name: isSnowingOrWet
        ? 'Weather-Sealed Insulated Shell Jacket'
        : 'Windproof Insulated Coat / Light Pheran',
      category: 'Outer',
      reason: `Stops ${maxWind6h.toFixed(0)} km/h wind penetration and seals your mid-layer warmth.`,
      iconName: 'shield',
    });
  } else if (level === 2) {
    items.push({
      id: 'outer-windbreaker',
      name: 'Light Insulated Vest or Windbreaker',
      category: 'Outer',
      reason: `Cuts ${maxWind6h.toFixed(0)} km/h breeze while remaining breathable on the move.`,
      iconName: 'wind',
    });
  }

  // 4. Footwear & Lower Protection
  if (level >= 4) {
    items.push({
      id: 'footwear-winter',
      name: 'Thermal Leggings, Wool Socks & Waterproof Lug Boots',
      category: 'Footwear',
      reason:
        minRawTemp6h <= 1
          ? 'High black-ice and slush risk; insulated soles prevent conductive cold from frozen ground.'
          : 'Protects extremities from prolonged freezing exposure.',
      iconName: 'footprints',
    });
  } else if (level === 3) {
    items.push({
      id: 'footwear-mid',
      name: 'Thermal Wool Socks & Weather-Resistant Boots',
      category: 'Footwear',
      reason: isSnowingOrWet
        ? 'Keeps feet dry in snow/damp pavement and adds slip-resistant traction.'
        : 'Prevents heat loss through chilled pavement and damp morning air.',
      iconName: 'footprints',
    });
  }

  // 5. Extremities & Accessories
  if (level === 5) {
    items.push({
      id: 'acc-arctic',
      name: 'Fleece-Lined Beanie, Balaclava & Insulated Gloves',
      category: 'Accessories',
      reason: `Sub-zero wind chill (${minEffectiveTemp6h.toFixed(0)}°C) threatens exposed ears, nose, and fingers.`,
      iconName: 'sparkles',
    });
  } else if (level === 4) {
    items.push({
      id: 'acc-harsh',
      name: 'Knit Wool Beanie, Neck Gaiter & Thermal Gloves',
      category: 'Accessories',
      reason: 'Closes collar and wrist gaps where cold drafts rapidly lower core temperature.',
      iconName: 'sparkles',
    });
  } else if (level === 3) {
    items.push({
      id: 'acc-cold',
      name: 'Knit Beanie & Wind-Resistant Gloves',
      category: 'Accessories',
      reason: 'Minimizes heat escape from head and hands during morning/evening commutes.',
      iconName: 'sparkles',
    });
  }

  // Build concise dynamic insight banner
  const triggerParts: string[] = [];
  if (minEffectiveTemp6h < current.temperature - 1.5) {
    triggerParts.push(
      `Wind chill drops feels-like temperature to ${minEffectiveTemp6h.toFixed(1)}°C`
    );
  } else {
    triggerParts.push(
      `Effective temperature holds near ${minEffectiveTemp6h.toFixed(1)}°C`
    );
  }

  if (maxWind6h >= 10) {
    triggerParts.push(`with ${maxWind6h.toFixed(0)} km/h gusts`);
  }

  if (tempDrop6h >= 2) {
    triggerParts.push(`and a ${tempDrop6h.toFixed(1)}°C drop over the next 6 hours`);
  } else {
    triggerParts.push(`over the next 6 hours`);
  }

  const actionClause =
    level >= 4
      ? 'High-loft insulation, sealed extremities, and a wind-blocking outer shell are essential.'
      : level === 3
        ? 'Moisture-wicking base + wind-blocking outer shell recommended.'
        : level === 2
          ? 'A breathable base with an adaptable wind-resistant mid/outer layer is ideal.'
          : 'Light breathable clothing keeps you comfortable in mild air.';

  const snowClause =
    current.snowfall > 0
      ? ` Active snowfall (${current.snowfall.toFixed(1)} cm/h) also requires waterproof outerwear.`
      : isDampCold
        ? ` Elevated ${current.humidity}% humidity increases conductive chill.`
        : '';

  const triggerReason = `${triggerParts.join(' ')}. ${actionClause}${snowClause}`;

  return {
    level,
    title: meta.title,
    recommendedLayersCount: meta.recommendedLayersCount,
    summaryCountText: `${meta.recommendedLayersCount} Essential Layer${meta.recommendedLayersCount === 1 ? '' : 's'} Recommended`,
    triggerReason,
    items,
    minEffectiveTemp6h: Number(minEffectiveTemp6h.toFixed(1)),
    maxWind6h: Number(maxWind6h.toFixed(1)),
    tempDrop6h,
  };
}
