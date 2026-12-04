import { useEffect, useState } from "react";

/** Fecha actual, refrescada cada 15 s. Formatear con la zona horaria de la ciudad. */
export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
