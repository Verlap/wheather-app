/** Valor redondeado con unidad, o "—" si no hay dato. */
export const fmt = (value: number | null, unit: string, sep = " ") =>
  value == null ? "—" : `${Math.round(value)}${sep}${unit}`;

/** Temperatura redondeada con grado: "24°". */
export const formatTemp = (value: number | null) => (value == null ? "—" : `${Math.round(value)}°`);

/** Parsea "YYYY-MM-DD" como fecha local (evita que el dia se corra por UTC). */
const parseDay = (isoDate: string) => {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** "jue 4" para la lista de proximos dias. */
export const formatShortDay = (isoDate: string) =>
  parseDay(isoDate).toLocaleDateString("es", { weekday: "short", day: "numeric" });

/** "jueves, 4 de diciembre" para lectores de pantalla. */
export const formatLongDay = (isoDate: string) =>
  parseDay(isoDate).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });

/** Fecha y hora actuales en la zona horaria de la ciudad. */
export const formatLocalNow = (timeZone: string, now = new Date()) => ({
  date: now.toLocaleDateString("es", { timeZone, weekday: "long", day: "numeric", month: "long" }),
  time: now.toLocaleTimeString("es", { timeZone, hour: "2-digit", minute: "2-digit" }),
});

export const placeName = (city: { name: string; admin1?: string; country?: string }) =>
  [city.name, city.admin1, city.country].filter(Boolean).join(", ");
