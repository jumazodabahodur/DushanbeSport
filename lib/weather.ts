// Mock weather data for Dushanbe — tied to specific hours
// Based on typical summer conditions in Dushanbe, Tajikistan

export type WeatherAlert = 'hot' | 'perfect' | null

export interface SlotWeather {
  temp: number
  emoji: string
  label: string   // short condition label (Russian)
  alert: WeatherAlert
}

// Realistic Dushanbe summer temperatures by hour
const WEATHER_BY_HOUR: Record<number, SlotWeather> = {
  7:  { temp: 24, emoji: '🌤️', label: 'Облачно',     alert: null },
  8:  { temp: 26, emoji: '☀️',  label: 'Ясно',        alert: null },
  9:  { temp: 30, emoji: '☀️',  label: 'Солнечно',    alert: null },
  10: { temp: 34, emoji: '☀️',  label: 'Жарко',       alert: null },
  11: { temp: 37, emoji: '🌡️', label: 'Очень жарко', alert: 'hot' },
  12: { temp: 39, emoji: '🌡️', label: 'Зной',         alert: 'hot' },
  13: { temp: 41, emoji: '🌡️', label: 'Жара',         alert: 'hot' },
  14: { temp: 40, emoji: '🌡️', label: 'Зной',         alert: 'hot' },
  15: { temp: 38, emoji: '🌡️', label: 'Жарко',        alert: 'hot' },
  16: { temp: 37, emoji: '🌡️', label: 'Жарко',        alert: 'hot' },
  17: { temp: 34, emoji: '⛅',  label: 'Тепло',        alert: null },
  18: { temp: 30, emoji: '🌤️', label: 'Тепло',        alert: null },
  19: { temp: 27, emoji: '🌆', label: 'Комфортно',    alert: 'perfect' },
  20: { temp: 25, emoji: '🌆', label: 'Идеально',     alert: 'perfect' },
  21: { temp: 24, emoji: '🌙', label: 'Вечер',        alert: 'perfect' },
  22: { temp: 22, emoji: '🌙', label: 'Прохладно',    alert: 'perfect' },
  23: { temp: 21, emoji: '🌙', label: 'Ночь',         alert: 'perfect' },
}

/**
 * Returns weather data for a given time slot string.
 * Handles formats: "18:00", "18:00 - 19:00", "18:00 – 19:00"
 */
export function getSlotWeather(timeStr: string): SlotWeather | null {
  const hour = parseInt(timeStr.split(':')[0], 10)
  if (isNaN(hour)) return null
  return WEATHER_BY_HOUR[hour] ?? null
}
