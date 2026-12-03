import { describeWeather } from "../api/weatherCodes";
import { getScene } from "../weather/scenes";

interface Props {
  code: number | null | undefined;
  isDay?: boolean;
  className?: string;
}

/** Icono de Weather Icons para un codigo WMO, con descripcion accesible. */
export function WeatherIcon({ code, isDay = true, className }: Props) {
  const { icon } = getScene(code, isDay);
  return (
    <i
      className={["wi", icon, className].filter(Boolean).join(" ")}
      role="img"
      aria-label={describeWeather(code)}
    />
  );
}
