const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const AIR_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";

/** Los modelos no se actualizan mas rapido que esto. */
const CACHE_TTL_MS = 15 * 60 * 1000;

export class OpenMeteoError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "OpenMeteoError";
    this.status = status;
  }
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  const body = await res.json().catch(() => null);
  if (!res.ok || body?.error) {
    const reason =
      res.status === 429
        ? "Limite de llamadas excedido, intenta en unos minutos"
        : (body?.reason ?? res.statusText);
    throw new OpenMeteoError(`Open-Meteo: ${reason}`, res.status);
  }
  return body as T;
}

// ---------- Geocoding ----------

export interface GeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  country?: string;
  country_code?: string;
  admin1?: string;
}

export async function searchCity(
  name: string,
  options: { countryCode?: string; signal?: AbortSignal } = {},
): Promise<GeoResult[]> {
  const params = new URLSearchParams({ name, count: "5", language: "es", format: "json" });
  if (options.countryCode) params.set("countryCode", options.countryCode);
  // Si no hay coincidencias, `results` no viene en la respuesta.
  const data = await getJson<{ results?: GeoResult[] }>(`${GEO_URL}?${params}`, options.signal);
  return data.results ?? [];
}

// ---------- Forecast ----------

const CURRENT_VARS = [
  "temperature_2m",
  "apparent_temperature",
  "relative_humidity_2m",
  "precipitation",
  "weather_code",
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_gusts_10m",
  "pressure_msl",
  "is_day",
] as const;

const DAILY_VARS = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "precipitation_sum",
  "precipitation_probability_max",
  "uv_index_max",
] as const;

/** Variables diarias que llegan como hora local ISO ("2026-12-03T05:50"), no como numero. */
const DAILY_TIME_VARS = ["sunrise", "sunset"] as const;

const HOURLY_VARS = ["temperature_2m", "precipitation_probability", "weather_code", "is_day"] as const;

/** Horas de pronostico horario; Open-Meteo las cuenta desde la hora actual. */
const HOURS = 24;

type CurrentVar = (typeof CURRENT_VARS)[number];
type DailyVar = (typeof DAILY_VARS)[number];
type DailyTimeVar = (typeof DAILY_TIME_VARS)[number];
type HourlyVar = (typeof HOURLY_VARS)[number];

interface ForecastResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  utc_offset_seconds: number;
  current_units: Record<CurrentVar, string>;
  current: { time: string; interval: number } & Record<CurrentVar, number | null>;
  daily_units: Record<DailyVar, string>;
  daily: { time: string[] } & Record<DailyVar, (number | null)[]> & Record<DailyTimeVar, (string | null)[]>;
  hourly: { time: string[] } & Record<HourlyVar, (number | null)[]>;
}

export interface CurrentWeather {
  /** Hora local de la ubicacion, ISO sin offset (no pasar por new Date como UTC). */
  time: string;
  temperature: number | null;
  apparentTemperature: number | null;
  humidity: number | null;
  precipitation: number | null;
  code: number | null;
  windSpeed: number | null;
  /** Grados desde donde sopla el viento (0 = norte, 90 = este). */
  windDirection: number | null;
  windGusts: number | null;
  /** Presion a nivel del mar, hPa. */
  pressure: number | null;
  isDay: boolean;
}

export interface DailyForecast {
  /** YYYY-MM-DD en la zona horaria de la ubicacion. */
  date: string;
  code: number | null;
  max: number | null;
  min: number | null;
  rain: number | null;
  rainProbability: number | null;
  uvMax: number | null;
  /** Hora local ISO sin offset. */
  sunrise: string | null;
  sunset: string | null;
}

export interface HourlyForecast {
  /** Hora local ISO sin offset ("2026-12-03T18:00"). */
  time: string;
  temperature: number | null;
  rainProbability: number | null;
  code: number | null;
  isDay: boolean;
}

export interface Forecast {
  timezone: string;
  current: CurrentWeather;
  daily: DailyForecast[];
  hourly: HourlyForecast[];
  units: {
    temperature: string;
    wind: string;
    precipitation: string;
    pressure: string;
  };
  fetchedAt: number;
}

const forecastCache = new Map<string, Forecast>();

const cacheKey = (lat: number, lon: number, days: number) =>
  `${lat.toFixed(2)},${lon.toFixed(2)},${days}`;

export async function getForecast(
  lat: number,
  lon: number,
  options: { days?: number; signal?: AbortSignal } = {},
): Promise<Forecast> {
  const days = options.days ?? 7;
  const key = cacheKey(lat, lon, days);
  const cached = forecastCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) return cached;

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: CURRENT_VARS.join(","),
    daily: [...DAILY_VARS, ...DAILY_TIME_VARS].join(","),
    hourly: HOURLY_VARS.join(","),
    forecast_hours: String(HOURS),
    timezone: "auto",
    forecast_days: String(days),
  });

  let data: ForecastResponse;
  try {
    data = await getJson<ForecastResponse>(`${FORECAST_URL}?${params}`, options.signal);
  } catch (err) {
    // Ante limite excedido, servir lo que haya en cache aunque este vencido.
    if (err instanceof OpenMeteoError && err.status === 429 && cached) return cached;
    throw err;
  }

  // Convertir arreglos paralelos en objetos
  const daily: DailyForecast[] = data.daily.time.map((date, i) => ({
    date,
    code: data.daily.weather_code[i],
    max: data.daily.temperature_2m_max[i],
    min: data.daily.temperature_2m_min[i],
    rain: data.daily.precipitation_sum[i],
    rainProbability: data.daily.precipitation_probability_max[i],
    uvMax: data.daily.uv_index_max[i],
    sunrise: data.daily.sunrise[i],
    sunset: data.daily.sunset[i],
  }));

  const hourly: HourlyForecast[] = data.hourly.time.map((time, i) => ({
    time,
    temperature: data.hourly.temperature_2m[i],
    rainProbability: data.hourly.precipitation_probability[i],
    code: data.hourly.weather_code[i],
    isDay: data.hourly.is_day[i] === 1,
  }));

  const c = data.current;
  const forecast: Forecast = {
    timezone: data.timezone,
    current: {
      time: c.time,
      temperature: c.temperature_2m,
      apparentTemperature: c.apparent_temperature,
      humidity: c.relative_humidity_2m,
      precipitation: c.precipitation,
      code: c.weather_code,
      windSpeed: c.wind_speed_10m,
      windDirection: c.wind_direction_10m,
      windGusts: c.wind_gusts_10m,
      pressure: c.pressure_msl,
      isDay: c.is_day === 1,
    },
    daily,
    hourly,
    units: {
      temperature: data.current_units.temperature_2m,
      wind: data.current_units.wind_speed_10m,
      precipitation: data.daily_units.precipitation_sum,
      pressure: data.current_units.pressure_msl,
    },
    fetchedAt: Date.now(),
  };

  forecastCache.set(key, forecast);
  return forecast;
}

// ---------- Calidad del aire ----------

export interface AirQuality {
  /** Indice de calidad del aire de EE. UU. (0-500). */
  usAqi: number | null;
  /** Particulas finas, μg/m³. */
  pm25: number | null;
  fetchedAt: number;
}

interface AirQualityResponse {
  current: { time: string; us_aqi: number | null; pm2_5: number | null };
}

const airCache = new Map<string, AirQuality>();

export async function getAirQuality(
  lat: number,
  lon: number,
  options: { signal?: AbortSignal } = {},
): Promise<AirQuality> {
  const key = cacheKey(lat, lon, 0);
  const cached = airCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) return cached;

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "us_aqi,pm2_5",
    timezone: "auto",
  });

  let data: AirQualityResponse;
  try {
    data = await getJson<AirQualityResponse>(`${AIR_URL}?${params}`, options.signal);
  } catch (err) {
    if (err instanceof OpenMeteoError && err.status === 429 && cached) return cached;
    throw err;
  }

  const air: AirQuality = { usAqi: data.current.us_aqi, pm25: data.current.pm2_5, fetchedAt: Date.now() };
  airCache.set(key, air);
  return air;
}
