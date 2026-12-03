import type { CSSProperties } from "react";
import type { DailyForecast as Day } from "../api/openMeteo";
import { describeWeather } from "../api/weatherCodes";
import { formatLongDay, formatShortDay, formatTemp } from "../lib/format";
import { WeatherIcon } from "./WeatherIcon";

interface Props {
  days: Day[];
}

/** Proximos dias; la barra ubica el min/max de cada dia dentro del rango de la semana. */
export function DailyForecast({ days }: Props) {
  const mins = days.map((d) => d.min).filter((v): v is number => v != null);
  const maxs = days.map((d) => d.max).filter((v): v is number => v != null);
  const low = Math.min(...mins);
  const high = Math.max(...maxs);
  const span = high - low || 1;

  return (
    <section className="panel days" aria-labelledby="days-title">
      <h2 id="days-title" className="panel__title">
        Próximos {days.length} días
      </h2>
      <ol className="days__list">
        {days.map((d, i) => {
          const hasRange = d.min != null && d.max != null;
          const bar = hasRange
            ? ({
                "--from": `${((d.min! - low) / span) * 100}%`,
                "--to": `${((d.max! - low) / span) * 100}%`,
              } as CSSProperties)
            : undefined;
          return (
            <li key={d.date} className="day">
              <span className="day__name">
                <span aria-hidden>{i === 0 ? "Hoy" : formatShortDay(d.date)}</span>
                <span className="visually-hidden">{formatLongDay(d.date)}</span>
              </span>
              <WeatherIcon code={d.code} className="day__icon" />
              <span className="visually-hidden">{describeWeather(d.code)}.</span>
              <span className="day__temps">
                <span className="day__min">
                  <span className="visually-hidden">mínima </span>
                  {formatTemp(d.min)}
                </span>
                <span className="day__bar" style={bar} aria-hidden />
                <span className="day__max">
                  <span className="visually-hidden">máxima </span>
                  {formatTemp(d.max)}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
