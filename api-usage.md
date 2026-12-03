# Open-Meteo API - Referencia para el proyecto

Referencia interna para integrar Open-Meteo sin consultar la documentacion oficial.
Fuente: https://open-meteo.com/en/docs (revisado 2026-12-03). Si algo no esta aqui, consultar la doc oficial antes de inventar parametros.

## Reglas del plan gratuito (obligatorias)

- Sin API key, sin registro. NO enviar `apikey` (solo aplica a planes comerciales con prefijo `customer-` en el host).
- Solo uso NO comercial. Si el proyecto pasa a generar ingresos (ventas, publicidad), se necesita plan pago.
- Limites: < 10.000 llamadas/dia, 5.000/hora, 600/minuto.
- Licencia CC BY 4.0: la UI debe mostrar atribucion visible, p. ej. "Datos del clima: Open-Meteo.com" con enlace a https://open-meteo.com.
- No hay alertas meteorologicas oficiales ni webhooks. No implementar funcionalidades que dependan de eso con esta API.

## Endpoints

| Uso | URL |
|---|---|
| Pronostico + clima actual | `https://api.open-meteo.com/v1/forecast` |
| Busqueda de ciudades (geocoding) | `https://geocoding-api.open-meteo.com/v1/search` |
| Historico | `https://archive-api.open-meteo.com/v1/archive` |
| Calidad del aire | `https://air-quality-api.open-meteo.com/v1/air-quality` |

Todas son GET con query string y devuelven JSON.

## Flujo estandar

1. El usuario escribe una ciudad -> llamar a geocoding -> obtener `latitude`, `longitude`, `timezone`.
2. Con las coordenadas -> llamar a forecast.
3. Guardar en cache la respuesta por ubicacion (ver Cache).

## Geocoding

`GET https://geocoding-api.open-meteo.com/v1/search`

| Parametro | Tipo | Notas |
|---|---|---|
| `name` | string, requerido | Nombre o codigo postal. Admite "Ciudad, Pais". |
| `count` | int | Default 10, max 100. |
| `language` | string | Default `en`. Usar `es`. En minusculas. |
| `countryCode` | string | ISO-3166-1 alpha-2, p. ej. `CO`. |
| `format` | string | `json` (default) o `protobuf`. |

Respuesta: `{ results: [...] }`. Si no hay coincidencias, `results` NO viene (no es arreglo vacio): validar con `data.results?.length`.
Campos utiles de cada resultado: `id`, `name`, `latitude`, `longitude`, `elevation`, `timezone`, `country`, `country_code`, `admin1` (departamento/estado), `admin2`, `population`, `postcodes`. Los campos vacios se omiten.

Ejemplo:
```
https://geocoding-api.open-meteo.com/v1/search?name=Bucaramanga&count=5&language=es&countryCode=CO
```

## Forecast

`GET https://api.open-meteo.com/v1/forecast`

### Parametros

| Parametro | Valores | Notas |
|---|---|---|
| `latitude`, `longitude` | float, requeridos | WGS84. Longitud negativa en America. |
| `current` | lista separada por comas | Mismos nombres que `hourly`. Basado en datos cada 15 min. |
| `hourly` | lista separada por comas | Ver variables abajo. |
| `daily` | lista separada por comas | REQUIERE `timezone`. |
| `timezone` | nombre tz o `auto` | Default `GMT`. Usar siempre `auto` o el `timezone` del geocoding. |
| `forecast_days` | 0-16 | Default 7. |
| `past_days` | 0-92 | Default 0. |
| `forecast_hours`, `past_hours` | int | Limitar el rango horario. |
| `start_date`, `end_date` | `YYYY-MM-DD` | Alternativa a forecast_days/past_days. |
| `temperature_unit` | `celsius` (default), `fahrenheit` | |
| `wind_speed_unit` | `kmh` (default), `ms`, `mph`, `kn` | |
| `precipitation_unit` | `mm` (default), `inch` | |
| `timeformat` | `iso8601` (default), `unixtime` | Con unixtime sumar `utc_offset_seconds` para hora local. |
| `models` | `auto` (default) | Dejar en `auto` salvo necesidad especifica. |

### Variables `hourly` / `current`

`temperature_2m`, `relative_humidity_2m`, `apparent_temperature`, `precipitation_probability`, `precipitation`, `rain`, `snowfall`, `weather_code`, `cloud_cover`, `pressure_msl`, `wind_speed_10m`, `wind_direction_10m`, `wind_gusts_10m`, `shortwave_radiation`, `uv_index`, `is_day`.

Nota: `precipitation_probability` es variable horaria; para `current` preferir `precipitation`.

### Variables `daily`

`weather_code`, `temperature_2m_max`, `temperature_2m_min`, `precipitation_sum`, `precipitation_hours`, `precipitation_probability_max`, `sunrise`, `sunset`, `wind_speed_10m_max`, `uv_index_max`, `et0_fao_evapotranspiration`.

### Ejemplo

```
https://api.open-meteo.com/v1/forecast?latitude=7.1254&longitude=-73.1198&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day&hourly=temperature_2m,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto&forecast_days=7
```

### Forma de la respuesta (IMPORTANTE)

`hourly` y `daily` son ARREGLOS PARALELOS, no listas de objetos. El indice `i` de `time` corresponde al indice `i` de cada variable.

```json
{
  "latitude": 7.125,
  "longitude": -73.125,
  "elevation": 959.0,
  "generationtime_ms": 0.1,
  "utc_offset_seconds": -18000,
  "timezone": "America/Bogota",
  "timezone_abbreviation": "GMT-5",
  "current_units": { "temperature_2m": "°C" },
  "current": { "time": "2026-12-03T11:45", "interval": 900, "temperature_2m": 24.1, "weather_code": 2 },
  "hourly_units": { "temperature_2m": "°C" },
  "hourly": { "time": ["2026-12-03T00:00", "..."], "temperature_2m": [19.8, "..."] },
  "daily_units": { "temperature_2m_max": "°C" },
  "daily": { "time": ["2026-12-03", "..."], "temperature_2m_max": [27.3, "..."] }
}
```

- Las horas en `time` ya vienen en la zona horaria pedida, en formato ISO local SIN offset. No convertirlas con `new Date()` asumiendo UTC.
- Los valores pueden ser `null` (dato no disponible). Manejarlo en la UI.
- Solo vienen las variables que se pidieron.

### Errores

HTTP 400 con cuerpo `{ "error": true, "reason": "..." }` (p. ej. variable mal escrita, `daily` sin `timezone`). Mostrar o registrar `reason`.

## Historico

`GET https://archive-api.open-meteo.com/v1/archive`

Mismos parametros `latitude`, `longitude`, `hourly`, `daily`, `timezone` y unidades que forecast, pero con `start_date` y `end_date` (`YYYY-MM-DD`) obligatorios. Para los ultimos dias es mas simple usar `past_days` en el endpoint de forecast.

## Calidad del aire

`GET https://air-quality-api.open-meteo.com/v1/air-quality`

Parametros `latitude`, `longitude`, `hourly` / `current`, `timezone`. Variables: `pm10`, `pm2_5` (μg/m³), `us_aqi`, `european_aqi`. Misma forma de respuesta con arreglos paralelos.

## Codigos WMO (`weather_code`)

```ts
export const WMO_CODES: Record<number, string> = {
  0: "Despejado",
  1: "Mayormente despejado",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Niebla",
  48: "Niebla con escarcha",
  51: "Llovizna ligera",
  53: "Llovizna moderada",
  55: "Llovizna densa",
  56: "Llovizna helada ligera",
  57: "Llovizna helada densa",
  61: "Lluvia ligera",
  63: "Lluvia moderada",
  65: "Lluvia fuerte",
  66: "Lluvia helada ligera",
  67: "Lluvia helada fuerte",
  71: "Nevada ligera",
  73: "Nevada moderada",
  75: "Nevada fuerte",
  77: "Granos de nieve",
  80: "Chubascos ligeros",
  81: "Chubascos moderados",
  82: "Chubascos violentos",
  85: "Chubascos de nieve ligeros",
  86: "Chubascos de nieve fuertes",
  95: "Tormenta electrica",
  96: "Tormenta con granizo ligero",
  97: "Tormenta fuerte",
  99: "Tormenta con granizo fuerte",
};

export const describeWeather = (code: number | null) =>
  code == null ? "Sin datos" : WMO_CODES[code] ?? `Codigo ${code}`;
```

Para iconos: combinar `weather_code` con `is_day` (1 = dia, 0 = noche) para elegir variante dia/noche en codigos 0-2.

## Cliente de referencia (TypeScript)

```ts
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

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

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const body = await res.json();
  if (!res.ok || body?.error) {
    throw new Error(`Open-Meteo: ${body?.reason ?? res.statusText}`);
  }
  return body as T;
}

export async function searchCity(name: string, countryCode?: string): Promise<GeoResult[]> {
  const params = new URLSearchParams({ name, count: "5", language: "es", format: "json" });
  if (countryCode) params.set("countryCode", countryCode);
  const data = await getJson<{ results?: GeoResult[] }>(`${GEO_URL}?${params}`);
  return data.results ?? [];
}

export interface DailyForecast {
  date: string;
  code: number | null;
  max: number | null;
  min: number | null;
  rain: number | null;
}

export async function getForecast(lat: number, lon: number, days = 7) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
    timezone: "auto",
    forecast_days: String(days),
  });
  const data = await getJson<any>(`${FORECAST_URL}?${params}`);

  // Convertir arreglos paralelos en objetos
  const daily: DailyForecast[] = data.daily.time.map((date: string, i: number) => ({
    date,
    code: data.daily.weather_code[i],
    max: data.daily.temperature_2m_max[i],
    min: data.daily.temperature_2m_min[i],
    rain: data.daily.precipitation_sum[i],
  }));

  return { timezone: data.timezone, current: data.current, units: data.current_units, daily };
}
```

## Cache y buenas practicas

- Cachear por ubicacion (lat/lon redondeados a 2 decimales) durante 15-30 min; los modelos no se actualizan mas rapido.
- Si hay backend, centralizar las llamadas y la cache ahi, no en cada cliente, para no acercarse al limite diario.
- Debounce de 300-500 ms en el buscador de ciudades antes de llamar a geocoding.
- Pedir solo las variables que la UI usa: respuestas mas pequenas y rapidas.
- Manejar 429 (limite excedido) con reintento con espera y mostrando los datos en cache.