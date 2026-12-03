import type { Forecast } from "../api/openMeteo";
import { fmt, formatTemp } from "../lib/format";

interface Props {
  forecast: Forecast;
}

/**
 * Detalles de hoy. En la fase 4 se suman proximas horas, amanecer/atardecer,
 * UV, presion, rafagas y calidad del aire.
 */
export function DetailsPanel({ forecast }: Props) {
  const { current, units } = forecast;
  const today = forecast.daily[0];

  const items = [
    { icon: "wi-thermometer", label: "Sensación térmica", value: formatTemp(current.apparentTemperature) },
    {
      icon: "wi-thermometer-exterior",
      label: "Mínima y máxima",
      value: `${formatTemp(today?.min ?? null)} / ${formatTemp(today?.max ?? null)}`,
    },
    { icon: "wi-umbrella", label: "Probabilidad de lluvia", value: fmt(today?.rainProbability ?? null, "%", "") },
    { icon: "wi-raindrop", label: "Lluvia acumulada hoy", value: fmt(today?.rain ?? null, units.precipitation) },
  ];

  return (
    <section className="panel details" aria-labelledby="details-title">
      <h2 id="details-title" className="panel__title">
        Hoy en detalle
      </h2>
      <dl className="details__list">
        {items.map((item) => (
          <div key={item.label} className="detail">
            <dt className="detail__label">
              <i className={`wi ${item.icon} detail__icon`} aria-hidden />
              {item.label}
            </dt>
            <dd className="detail__value">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
