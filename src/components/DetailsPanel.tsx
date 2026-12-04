import type { CSSProperties, ReactNode } from "react";
import type { AirQuality, Forecast } from "../api/openMeteo";
import { aqiLevel, cardinal, fmt, formatTemp, uvLevel } from "../lib/format";
import { SunArc } from "./SunArc";

/** Tope de la escala visual del AQI; por encima ya es "peligrosa". */
const AQI_SCALE_MAX = 300;

export type AirState = { status: "loading" } | { status: "error" } | { status: "ready"; data: AirQuality };

interface Props {
  forecast: Forecast;
  air: AirState;
}

interface Detail {
  icon: string;
  label: string;
  value: string;
  note?: ReactNode;
}

export function DetailsPanel({ forecast, air }: Props) {
  const { current, units, daily } = forecast;
  const today = daily[0];

  const details: Detail[] = [
    { icon: "wi-thermometer", label: "Sensación", value: formatTemp(current.apparentTemperature) },
    {
      icon: "wi-hot",
      label: "UV máximo",
      value: today?.uvMax == null ? "—" : String(Math.round(today.uvMax)),
      note: today?.uvMax == null ? undefined : uvLevel(today.uvMax),
    },
    { icon: "wi-umbrella", label: "Prob. de lluvia", value: fmt(today?.rainProbability ?? null, "%", "") },
    { icon: "wi-raindrop", label: "Lluvia hoy", value: fmt(today?.rain ?? null, units.precipitation) },
    { icon: "wi-barometer", label: "Presión", value: fmt(current.pressure, units.pressure) },
    {
      icon: "wi-strong-wind",
      label: "Ráfagas",
      value: fmt(current.windGusts, units.wind),
      note:
        current.windDirection == null ? undefined : (
          <>
            {/* El dato dice de donde viene el viento; la flecha apunta hacia donde va. */}
            <i
              className="wi wi-direction-up detail__arrow"
              style={{ "--deg": `${current.windDirection + 180}deg` } as CSSProperties}
              aria-hidden
            />{" "}
            del {cardinal(current.windDirection)}
          </>
        ),
    },
  ];

  return (
    <div className="panel details">
      {today && (
        <section className="details__block" aria-labelledby="sun-title">
          <h2 id="sun-title" className="panel__title">
            Sol
          </h2>
          <SunArc today={today} tomorrow={daily[1]} timeZone={forecast.timezone} />
        </section>
      )}

      <section className="details__block" aria-labelledby="details-title">
        <h2 id="details-title" className="panel__title">
          Hoy en detalle
        </h2>
        <dl className="details__list">
          {details.map((d) => (
            <div key={d.label} className="detail">
              <dt className="detail__label">
                <i className={`wi ${d.icon} detail__icon`} aria-hidden />
                {d.label}
              </dt>
              <dd className="detail__value">
                {d.value}
                {d.note && <span className="detail__note">{d.note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="details__block" aria-labelledby="air-title">
        <h2 id="air-title" className="panel__title">
          Calidad del aire
        </h2>
        <AirQualityInfo air={air} />
      </section>
    </div>
  );
}

function AirQualityInfo({ air }: { air: AirState }) {
  if (air.status === "loading") return <p className="air__status">Cargando…</p>;
  if (air.status === "error" || air.data.usAqi == null)
    return <p className="air__status">No disponible por ahora. Vuelve a buscar la ciudad en unos minutos.</p>;

  const { usAqi, pm25 } = air.data;
  const level = aqiLevel(usAqi);
  const marker = { "--at": `${(Math.min(usAqi, AQI_SCALE_MAX) / AQI_SCALE_MAX) * 100}%`, "--level": level.color } as CSSProperties;

  return (
    <div className="air" style={marker}>
      <p className="air__reading">
        <span className="air__value">{usAqi}</span>
        <span className="air__label">{level.label}</span>
      </p>
      <div className="air__scale" aria-hidden>
        <span className="air__marker" />
      </div>
      <p className="air__pm">
        PM2.5: {pm25 == null ? "—" : `${pm25.toFixed(1)} μg/m³`}
        <span className="visually-hidden">. Índice de calidad del aire de EE. UU.: {usAqi}.</span>
      </p>
    </div>
  );
}
