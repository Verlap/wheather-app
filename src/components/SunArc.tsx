import type { DailyForecast } from "../api/openMeteo";
import { formatHour, localMinutesNow, minutesOf } from "../lib/format";
import { useNow } from "../lib/useNow";

const R = 90;
const CX = 100;
const CY = 96;
const ARC = `M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`;

const duration = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};

interface Props {
  today: DailyForecast;
  tomorrow?: DailyForecast;
  timeZone: string;
}

/** Arco del sol entre amanecer y atardecer, con su posicion actual. */
export function SunArc({ today, tomorrow, timeZone }: Props) {
  const now = localMinutesNow(timeZone, useNow());
  if (!today.sunrise || !today.sunset) return <p className="sun__status">Sin datos de amanecer y atardecer.</p>;

  const rise = minutesOf(today.sunrise);
  const set = minutesOf(today.sunset);
  const isDay = now >= rise && now <= set;
  const f = Math.min(1, Math.max(0, (now - rise) / (set - rise)));
  const sunX = CX - R * Math.cos(Math.PI * f);
  const sunY = CY - R * Math.sin(Math.PI * f);

  let status: string;
  if (isDay) status = `Quedan ${duration(set - now)} de luz`;
  else if (now < rise) status = `Amanece en ${duration(rise - now)}`;
  else status = tomorrow?.sunrise ? `Mañana amanece a las ${formatHour(tomorrow.sunrise)}` : "El sol ya se puso";

  return (
    <div className="sun">
      <svg className="sun__arc" viewBox="0 0 200 104" aria-hidden>
        <line className="sun__horizon" x1="0" y1={CY} x2="200" y2={CY} />
        <path className="sun__track" d={ARC} />
        <path className="sun__progress" d={ARC} pathLength={100} strokeDasharray={`${f * 100} 100`} />
        {isDay && <circle className="sun__dot" cx={sunX} cy={sunY} r="7" />}
      </svg>
      <dl className="sun__times">
        <div>
          <dt>
            <i className="wi wi-sunrise" aria-hidden /> Amanecer
          </dt>
          <dd>{formatHour(today.sunrise)}</dd>
        </div>
        <div>
          <dt>
            <i className="wi wi-sunset" aria-hidden /> Atardecer
          </dt>
          <dd>{formatHour(today.sunset)}</dd>
        </div>
      </dl>
      <p className="sun__status">{status}</p>
    </div>
  );
}
