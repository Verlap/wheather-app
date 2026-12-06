import type { AirQuality, DailyForecast, Forecast, GeoResult, HourlyForecast } from "../api/openMeteo";

/** Datos de ejemplo para Storybook: Santiago de Chile un sabado de diciembre. */

/** "Ahora" en las historias: 12:30 en Santiago (UTC-3 en verano). */
export const FIXED_NOW = new Date("2026-12-05T15:30:00Z");
/** Antes del amanecer en Santiago (05:00). */
export const BEFORE_SUNRISE = new Date("2026-12-05T08:00:00Z");
/** Despues del atardecer en Santiago (22:00). */
export const AFTER_SUNSET = new Date("2026-12-06T01:00:00Z");

export const TIME_ZONE = "America/Santiago";

export const santiago: GeoResult = {
  id: 3871336,
  name: "Santiago",
  latitude: -33.45694,
  longitude: -70.64827,
  timezone: TIME_ZONE,
  country: "Chile",
  country_code: "CL",
  admin1: "Región Metropolitana",
};

export const cities: GeoResult[] = [
  santiago,
  { id: 3109642, name: "Santiago de Compostela", latitude: 42.88, longitude: -8.54, country: "España", admin1: "Galicia" },
  { id: 3492908, name: "Santiago de los Caballeros", latitude: 19.45, longitude: -70.69, country: "República Dominicana", admin1: "Santiago" },
  { id: 3536729, name: "Santiago de Cuba", latitude: 20.02, longitude: -75.82, country: "Cuba", admin1: "Santiago de Cuba" },
  { id: 3871337, name: "Santiago del Estero", latitude: -27.79, longitude: -64.26, country: "Argentina" },
];

export const longNameCity: GeoResult = {
  id: 1,
  name: "Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch",
  latitude: 53.22,
  longitude: -4.2,
  country: "Reino Unido",
  admin1: "Gales",
};

const DAYS: Omit<DailyForecast, "sunrise" | "sunset">[] = [
  { date: "2026-12-05", code: 1, max: 29, min: 12, rain: 0, rainProbability: 5, uvMax: 10.4 },
  { date: "2026-12-06", code: 2, max: 27, min: 13, rain: 0, rainProbability: 10, uvMax: 9.8 },
  { date: "2026-12-07", code: 3, max: 23, min: 14, rain: 0.2, rainProbability: 35, uvMax: 6.1 },
  { date: "2026-12-08", code: 61, max: 19, min: 11, rain: 4.6, rainProbability: 80, uvMax: 3.2 },
  { date: "2026-12-09", code: 80, max: 21, min: 10, rain: 1.8, rainProbability: 55, uvMax: 5.5 },
  { date: "2026-12-10", code: 0, max: 30, min: 11, rain: 0, rainProbability: 0, uvMax: 11.2 },
  { date: "2026-12-11", code: 0, max: 32, min: 14, rain: 0, rainProbability: 0, uvMax: 11.6 },
];

export const daily: DailyForecast[] = DAYS.map((d, i) => ({
  ...d,
  sunrise: `${d.date}T06:2${i % 10}`,
  sunset: `${d.date}T20:5${i % 10}`,
}));

/** 24 horas desde las 12:00, con una tarde de chubascos y la noche despejada. */
export const hourly: HourlyForecast[] = Array.from({ length: 24 }, (_, i) => {
  const h = (12 + i) % 24;
  const day = i < 12 ? "2026-12-05" : "2026-12-06";
  const isDay = h >= 7 && h < 21;
  const temperature = Math.round(20 + 9 * Math.sin(((h - 9) / 24) * 2 * Math.PI));
  const rainProbability = h >= 16 && h <= 18 ? 60 - (h - 16) * 15 : h === 15 ? 25 : 5;
  const code = rainProbability >= 40 ? 80 : rainProbability >= 20 ? 2 : isDay ? 1 : 0;
  return { time: `${day}T${String(h).padStart(2, "0")}:00`, temperature, rainProbability, code, isDay };
});

export const forecast: Forecast = {
  timezone: TIME_ZONE,
  current: {
    time: "2026-12-05T12:30",
    temperature: 24.6,
    apparentTemperature: 25.3,
    humidity: 38,
    precipitation: 0,
    code: 1,
    windSpeed: 11.4,
    windDirection: 225,
    windGusts: 27.8,
    pressure: 1014.2,
    isDay: true,
  },
  daily,
  hourly,
  units: { temperature: "°C", wind: "km/h", precipitation: "mm", pressure: "hPa" },
  fetchedAt: FIXED_NOW.getTime(),
};

/** Pronostico con todos los valores opcionales en null (la API a veces no los trae). */
export const emptyForecast: Forecast = {
  ...forecast,
  current: {
    ...forecast.current,
    temperature: null,
    apparentTemperature: null,
    humidity: null,
    precipitation: null,
    code: null,
    windSpeed: null,
    windDirection: null,
    windGusts: null,
    pressure: null,
  },
  daily: daily.map((d) => ({ ...d, code: null, max: null, min: null, rain: null, rainProbability: null, uvMax: null, sunrise: null, sunset: null })),
  hourly: hourly.map((h) => ({ ...h, temperature: null, rainProbability: null, code: null })),
};

export const air = (usAqi: number | null, pm25: number | null = 12.4): AirQuality => ({
  usAqi,
  pm25,
  fetchedAt: FIXED_NOW.getTime(),
});
