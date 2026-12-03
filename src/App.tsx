import { useEffect, useState } from "react";
import { getForecast, searchCity, type Forecast, type GeoResult } from "./api/openMeteo";
import { describeWeather } from "./api/weatherCodes";
import { WeatherIcon } from "./components/WeatherIcon";

const DEBOUNCE_MS = 400;
const MIN_QUERY = 2;

const fmt = (value: number | null, unit: string) => (value == null ? "—" : `${value} ${unit}`);

/** Formatea "YYYY-MM-DD" sin pasar por UTC (evita que el dia se corra). */
const formatDay = (isoDate: string) => {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("es", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [city, setCity] = useState<GeoResult | null>(null);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [loadingForecast, setLoadingForecast] = useState(false);
  const [forecastError, setForecastError] = useState<string | null>(null);

  // Busqueda de ciudades con debounce
  useEffect(() => {
    const name = query.trim();
    if (name.length < MIN_QUERY) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        setResults(await searchCity(name, { signal: controller.signal }));
      } catch (err) {
        if (!controller.signal.aborted) setSearchError((err as Error).message);
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // Pronostico de la ciudad seleccionada
  useEffect(() => {
    if (!city) return;
    const controller = new AbortController();
    getForecast(city.latitude, city.longitude, { signal: controller.signal })
      .then(setForecast)
      .catch((err) => {
        if (!controller.signal.aborted) setForecastError((err as Error).message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingForecast(false);
      });
    return () => controller.abort();
  }, [city]);

  const selectCity = (r: GeoResult) => {
    setCity(r);
    setForecast(null);
    setForecastError(null);
    setLoadingForecast(true);
    setResults([]);
    setQuery("");
  };

  // Con menos de MIN_QUERY caracteres no se busca: no mostrar resultados viejos.
  const hasQuery = query.trim().length >= MIN_QUERY;
  const visibleResults = hasQuery ? results : [];
  const visibleSearchError = hasQuery ? searchError : null;

  return (
    <main>
      <h1>Clima</h1>

      <label>
        Buscar ciudad:{" "}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="p. ej. Bucaramanga"
          autoFocus
        />
      </label>
      {hasQuery && searching && <p>Buscando…</p>}
      {visibleSearchError && <p role="alert">{visibleSearchError}</p>}
      {hasQuery && !searching && visibleResults.length === 0 && !visibleSearchError && (
        <p>Sin resultados</p>
      )}
      {visibleResults.length > 0 && (
        <ul>
          {visibleResults.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => selectCity(r)}>
                {[r.name, r.admin1, r.country].filter(Boolean).join(", ")}
              </button>
            </li>
          ))}
        </ul>
      )}

      {city && (
        <section>
          <h2>{[city.name, city.admin1, city.country].filter(Boolean).join(", ")}</h2>
          {loadingForecast && <p>Cargando pronóstico…</p>}
          {forecastError && <p role="alert">{forecastError}</p>}

          {forecast && (
            <>
              <h3>Ahora ({forecast.current.time.replace("T", " ")}, {forecast.timezone})</h3>
              <ul>
                <li>
                  <WeatherIcon code={forecast.current.code} isDay={forecast.current.isDay} />{" "}
                  {describeWeather(forecast.current.code)} ({forecast.current.isDay ? "día" : "noche"})
                </li>
                <li>Temperatura: {fmt(forecast.current.temperature, forecast.units.temperature)}</li>
                <li>Sensación: {fmt(forecast.current.apparentTemperature, forecast.units.temperature)}</li>
                <li>Humedad: {fmt(forecast.current.humidity, "%")}</li>
                <li>Precipitación: {fmt(forecast.current.precipitation, forecast.units.precipitation)}</li>
                <li>Viento: {fmt(forecast.current.windSpeed, forecast.units.wind)}</li>
              </ul>

              <h3>Próximos 7 días</h3>
              <table>
                <thead>
                  <tr>
                    <th>Día</th>
                    <th>Estado</th>
                    <th>Mín</th>
                    <th>Máx</th>
                    <th>Lluvia</th>
                    <th>Prob.</th>
                  </tr>
                </thead>
                <tbody>
                  {forecast.daily.map((d) => (
                    <tr key={d.date}>
                      <td>{formatDay(d.date)}</td>
                      <td>
                        <WeatherIcon code={d.code} /> {describeWeather(d.code)}
                      </td>
                      <td>{fmt(d.min, forecast.units.temperature)}</td>
                      <td>{fmt(d.max, forecast.units.temperature)}</td>
                      <td>{fmt(d.rain, forecast.units.precipitation)}</td>
                      <td>{fmt(d.rainProbability, "%")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </section>
      )}

      <footer>
        <p>
          Datos del clima:{" "}
          <a href="https://open-meteo.com" target="_blank" rel="noreferrer">
            Open-Meteo.com
          </a>{" "}
          (CC BY 4.0)
        </p>
      </footer>
    </main>
  );
}

export default App;
