import { useEffect, useState } from "react";
import { getAirQuality, getForecast, type Forecast, type GeoResult } from "./api/openMeteo";
import { Attribution } from "./components/Attribution";
import { CurrentWeather } from "./components/CurrentWeather";
import { DailyForecast } from "./components/DailyForecast";
import { type AirState, DetailsPanel } from "./components/DetailsPanel";
import { HourlyStrip } from "./components/HourlyStrip";
import { SearchBar } from "./components/SearchBar";
import { timeOfDay } from "./weather/scenes";

function App() {
  const [city, setCity] = useState<GeoResult | null>(null);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [air, setAir] = useState<AirState>({ status: "loading" });

  // Pronostico de la ciudad seleccionada
  useEffect(() => {
    if (!city) return;
    const controller = new AbortController();
    getForecast(city.latitude, city.longitude, { signal: controller.signal })
      .then(setForecast)
      .catch((err) => {
        if (!controller.signal.aborted) setError((err as Error).message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [city]);

  // Calidad del aire: llamada aparte; si falla, el resto de la vista sigue igual.
  useEffect(() => {
    if (!city) return;
    const controller = new AbortController();
    getAirQuality(city.latitude, city.longitude, { signal: controller.signal })
      .then((data) => setAir({ status: "ready", data }))
      .catch(() => {
        if (!controller.signal.aborted) setAir({ status: "error" });
      });
    return () => controller.abort();
  }, [city]);

  const selectCity = (next: GeoResult) => {
    setCity(next);
    setForecast(null);
    setError(null);
    setLoading(true);
    setAir({ status: "loading" });
  };

  // Sin datos se asume dia; la fase 3 cambia el fondo segun la escena.
  const time = timeOfDay(forecast?.current.isDay ?? true);
  const ready = city && forecast;

  return (
    <div className="app" data-time={time} data-state={ready ? "ready" : "empty"}>
      <header className="app__search">
        <SearchBar onSelect={selectCity} autoFocus={!city} />
      </header>

      <main className="app__main">
        {ready ? (
          <>
            <CurrentWeather city={city} forecast={forecast} />
            <section className="panel hours-panel" aria-labelledby="hours-title">
              <h2 id="hours-title" className="panel__title">
                Próximas horas
              </h2>
              <HourlyStrip hours={forecast.hourly} />
            </section>
            <DailyForecast days={forecast.daily} />
            <DetailsPanel forecast={forecast} air={air} />
          </>
        ) : (
          <section className="intro" aria-live="polite">
            {loading && <p className="intro__text">Cargando el clima de {city?.name}…</p>}
            {error && (
              <p className="intro__text" role="alert">
                No pudimos cargar el clima de {city?.name}. {error}
              </p>
            )}
            {!city && (
              <>
                <h1 className="intro__title">¿Qué cielo hay hoy?</h1>
                <p className="intro__text">Escribe una ciudad arriba para ver su clima ahora y los próximos días.</p>
              </>
            )}
          </section>
        )}
      </main>

      <Attribution />
    </div>
  );
}

export default App;
