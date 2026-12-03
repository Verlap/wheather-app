/** Escena de fondo: agrupa los codigos WMO por como se ven en el cielo. */
export type Scene =
  | "clear"
  | "partly"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "sleet"
  | "snow"
  | "storm";

/** Controla la densidad/velocidad de las particulas del fondo. */
export type Intensity = "light" | "moderate" | "heavy";

export type TimeOfDay = "day" | "night";

export interface SceneInfo {
  scene: Scene;
  intensity: Intensity;
  /** Clase de Weather Icons, sin el prefijo `wi` (p. ej. "wi-day-sunny"). */
  icon: string;
  /** Tormenta con granizo (96, 99): el fondo suma piedras de granizo. */
  hail: boolean;
}

interface CodeStyle {
  scene: Scene;
  intensity: Intensity;
  day: string;
  night: string;
}

const style = (scene: Scene, intensity: Intensity, day: string, night = day): CodeStyle => ({
  scene,
  intensity,
  day,
  night,
});

const CODE_STYLES: Record<number, CodeStyle> = {
  0: style("clear", "light", "wi-day-sunny", "wi-night-clear"),
  1: style("clear", "light", "wi-day-sunny-overcast", "wi-night-alt-partly-cloudy"),
  2: style("partly", "light", "wi-day-cloudy", "wi-night-alt-cloudy"),
  3: style("cloudy", "moderate", "wi-cloudy"),
  45: style("fog", "moderate", "wi-day-fog", "wi-night-fog"),
  48: style("fog", "heavy", "wi-day-fog", "wi-night-fog"),
  51: style("drizzle", "light", "wi-day-sprinkle", "wi-night-alt-sprinkle"),
  53: style("drizzle", "moderate", "wi-day-sprinkle", "wi-night-alt-sprinkle"),
  55: style("drizzle", "heavy", "wi-day-sprinkle", "wi-night-alt-sprinkle"),
  56: style("sleet", "light", "wi-sleet"),
  57: style("sleet", "heavy", "wi-sleet"),
  61: style("rain", "light", "wi-rain"),
  63: style("rain", "moderate", "wi-rain"),
  65: style("rain", "heavy", "wi-rain"),
  66: style("sleet", "light", "wi-sleet"),
  67: style("sleet", "heavy", "wi-sleet"),
  71: style("snow", "light", "wi-snow"),
  73: style("snow", "moderate", "wi-snow"),
  75: style("snow", "heavy", "wi-snow"),
  77: style("snow", "light", "wi-snow"),
  80: style("rain", "light", "wi-day-showers", "wi-night-alt-showers"),
  81: style("rain", "moderate", "wi-day-showers", "wi-night-alt-showers"),
  82: style("rain", "heavy", "wi-day-showers", "wi-night-alt-showers"),
  85: style("snow", "light", "wi-day-snow", "wi-night-alt-snow"),
  86: style("snow", "heavy", "wi-day-snow", "wi-night-alt-snow"),
  95: style("storm", "moderate", "wi-day-thunderstorm", "wi-night-alt-thunderstorm"),
  96: style("storm", "moderate", "wi-day-hail", "wi-night-alt-hail"),
  97: style("storm", "heavy", "wi-day-thunderstorm", "wi-night-alt-thunderstorm"),
  99: style("storm", "heavy", "wi-day-hail", "wi-night-alt-hail"),
};

/** Sin dato o codigo desconocido: cielo despejado neutro con icono "N/A". */
const FALLBACK = style("clear", "light", "wi-na");

/**
 * Escena, intensidad e icono para un codigo WMO.
 * Por defecto usa la variante de dia (lo que quiere el pronostico diario).
 */
export function getScene(code: number | null | undefined, isDay = true): SceneInfo {
  const s = (code != null && CODE_STYLES[code]) || FALLBACK;
  return {
    scene: s.scene,
    intensity: s.intensity,
    icon: isDay ? s.day : s.night,
    hail: code === 96 || code === 99,
  };
}

export const timeOfDay = (isDay: boolean): TimeOfDay => (isDay ? "day" : "night");
