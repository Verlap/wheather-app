import type { Forecast, GeoResult } from "../api/openMeteo";
import { describeWeather } from "../api/weatherCodes";
import { fmt, formatLocalNow, formatTemp } from "../lib/format";
import { useNow } from "../lib/useNow";
import { WeatherIcon } from "./WeatherIcon";

interface Props {
  city: GeoResult;
  forecast: Forecast;
}

export function CurrentWeather({ city, forecast }: Props) {
  const { current, units } = forecast;
  const { date, time } = formatLocalNow(forecast.timezone, useNow());
  const region = [city.admin1, city.country].filter(Boolean).join(", ");

  return (
    <section className="now" aria-labelledby="now-city">
      <header className="now__place">
        <h1 id="now-city" className="now__city">
          {city.name}
        </h1>
        {region && <p className="now__region">{region}</p>}
      </header>

      <p className="now__when">
        <time className="now__time">{time}</time>
        <span className="now__date">{date}</span>
      </p>

      <div className="now__reading">
        <WeatherIcon code={current.code} isDay={current.isDay} className="now__icon" />
        <p className="now__temp">{formatTemp(current.temperature)}</p>
      </div>

      <p className="now__condition">{describeWeather(current.code)}</p>

      <dl className="now__stats">
        <div className="now__stat">
          <dt>
            <i className="wi wi-humidity" aria-hidden /> Humedad
          </dt>
          <dd>{fmt(current.humidity, "%", "")}</dd>
        </div>
        <div className="now__stat">
          <dt>
            <i className="wi wi-strong-wind" aria-hidden /> Viento
          </dt>
          <dd>{fmt(current.windSpeed, units.wind)}</dd>
        </div>
      </dl>
    </section>
  );
}
