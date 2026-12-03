import { useEffect, useState } from "react";
import { getForecast, type Forecast, type GeoResult } from "./api/openMeteo";
import { Attribution } from "./components/Attribution";
import { CurrentWeather } from "./components/CurrentWeather";
import { DailyForecast } from "./components/DailyForecast";
import { DetailsPanel } from "./components/DetailsPanel";
import { SearchBar } from "./components/SearchBar";
import { WeatherBackground } from "./components/WeatherBackground";
import { getScene, timeOfDay } from "./weather/scenes";

/**
 * Solo en desarrollo: forzar el fondo con ?code=<WMO>&time=night para revisar
 * cada escena sin depender del clima real (p. ej. ?code=99&time=night).
 */
const devSky = (() => {
  if (!import.meta.env.DEV) return null;
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");
  if (code == null) return null;
  return { code: Number(code), isDay: params.get("time") !== "night" };
})();

function App() {
  const [city, setCity] = useState<GeoResult | null>(null);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const selectCity = (next: GeoResult) => {
    setCity(next);
    setForecast(null);
    setError(null);
    setLoading(true);
  };

  // Sin ciudad: cielo despejado de dia.
  const code = devSky?.code ?? forecast?.current.code ?? 0;
  const isDay = devSky?.isDay ?? forecast?.current.isDay ?? true;
  const sky = getScene(code, isDay);
  const time = timeOfDay(isDay);
  const ready = city && forecast;

  return (
    <div
      className="app"
      data-scene={sky.scene}
      data-time={time}
      data-intensity={sky.intensity}
      data-state={ready ? "ready" : "empty"}
    >
      <WeatherBackground scene={sky.scene} time={time} intensity={sky.intensity} hail={sky.hail} />
      <header className="app__search">
        <SearchBar onSelect={selectCity} autoFocus={!city} />
      </header>

      <main className="app__main">
        {ready ? (
          <>
            <CurrentWeather city={city} forecast={forecast} />
            <DailyForecast days={forecast.daily} />
            <DetailsPanel forecast={forecast} />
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
