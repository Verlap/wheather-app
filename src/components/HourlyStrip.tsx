import type { HourlyForecast } from "../api/openMeteo";
import { describeWeather } from "../api/weatherCodes";
import { formatHour, formatTemp } from "../lib/format";
import { WeatherIcon } from "./WeatherIcon";

/** Por debajo de esto no se muestra la probabilidad de lluvia (ruido). */
const MIN_RAIN = 20;

interface Props {
  hours: HourlyForecast[];
}

/** Proximas 24 horas en una fila con scroll horizontal. */
export function HourlyStrip({ hours }: Props) {
  return (
    <ol className="hours" tabIndex={0} aria-label="Pronóstico por hora, desplázate para ver más">
      {hours.map((h, i) => {
        const rain = h.rainProbability != null && h.rainProbability >= MIN_RAIN ? h.rainProbability : null;
        return (
          <li key={h.time} className="hour">
            <span className="hour__time">{i === 0 ? "Ahora" : formatHour(h.time)}</span>
            <WeatherIcon code={h.code} isDay={h.isDay} className="hour__icon" />
            <span className="visually-hidden">{describeWeather(h.code)}.</span>
            <span className="hour__temp">{formatTemp(h.temperature)}</span>
            <span className="hour__rain">
              {rain != null && (
                <>
                  <i className="wi wi-raindrop" aria-hidden /> {rain}%
                  <span className="visually-hidden"> de probabilidad de lluvia</span>
                </>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
