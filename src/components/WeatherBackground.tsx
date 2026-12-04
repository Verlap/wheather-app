import { type CSSProperties, useMemo } from "react";
import type { Intensity, Scene, TimeOfDay } from "../weather/scenes";
import "./WeatherBackground.css";

interface Props {
  scene: Scene;
  time: TimeOfDay;
  intensity: Intensity;
  hail: boolean;
}

type Kind = "drop" | "flake" | "hail";

/** Pseudoaleatorio determinista: mismas particulas en cada render (render puro). */
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const between = (min: number, max: number, r: number) => min + (max - min) * r;

/** Cuantas particulas de cada tipo por escena e intensidad. */
const PARTICLES: Partial<Record<Scene, Record<Intensity, Partial<Record<Kind, number>>>>> = {
  drizzle: { light: { drop: 40 }, moderate: { drop: 60 }, heavy: { drop: 85 } },
  rain: { light: { drop: 60 }, moderate: { drop: 100 }, heavy: { drop: 150 } },
  sleet: { light: { drop: 35, flake: 20 }, moderate: { drop: 50, flake: 30 }, heavy: { drop: 70, flake: 40 } },
  snow: { light: { flake: 45 }, moderate: { flake: 75 }, heavy: { flake: 120 } },
  storm: { light: { drop: 110 }, moderate: { drop: 130 }, heavy: { drop: 170 } },
};

const CLOUDS: Partial<Record<Scene, number>> = {
  partly: 3,
  cloudy: 6,
  drizzle: 5,
  rain: 5,
  sleet: 5,
  snow: 4,
  storm: 6,
};

/** Duracion de caida (s) por tipo; la llovizna cae mas lento que la lluvia. */
function fallSpeed(kind: Kind, scene: Scene): [number, number] {
  if (kind === "flake") return [7, 13];
  if (kind === "hail") return [0.45, 0.7];
  if (scene === "drizzle") return [1.1, 1.6];
  return [0.55, 0.85];
}

function particles(kind: Kind, count: number, scene: Scene) {
  const [minD, maxD] = fallSpeed(kind, scene);
  const salt = kind === "drop" ? 1 : kind === "flake" ? 2 : 3;
  return Array.from({ length: count }, (_, i) => {
    const d = between(minD, maxD, rand(i, salt + 0.1));
    const style = {
      "--x": `${rand(i, salt) * 100}%`,
      "--d": `${d.toFixed(2)}s`,
      // Retraso negativo: al cargar, las particulas ya estan repartidas en pantalla.
      "--delay": `${(-rand(i, salt + 0.2) * d).toFixed(2)}s`,
      "--o": between(0.35, 0.8, rand(i, salt + 0.3)).toFixed(2),
      "--size": `${between(kind === "flake" ? 3 : 10, kind === "flake" ? 7 : 22, rand(i, salt + 0.4)).toFixed(1)}px`,
    } as CSSProperties;
    return <span key={`${kind}-${i}`} className={`sky__${kind}`} style={style} />;
  });
}

function clouds(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const d = between(110, 190, rand(i, 7));
    const style = {
      "--y": `${between(-6, 38, rand(i, 8)).toFixed(1)}vh`,
      // Posicion fija para cuando se reduce el movimiento.
      "--x": `${between(-15, 85, rand(i, 11)).toFixed(1)}vw`,
      "--w": `${between(30, 55, rand(i, 9)).toFixed(1)}vw`,
      "--d": `${d.toFixed(0)}s`,
      "--delay": `${(-rand(i, 10) * d).toFixed(0)}s`,
    } as CSSProperties;
    return <span key={i} className="sky__cloud" style={style} />;
  });
}

/** Fondo animado segun la escena del clima. Decorativo: oculto a lectores de pantalla. */
export function WeatherBackground({ scene, time, intensity, hail }: Props) {
  const precip = useMemo(() => {
    const counts = PARTICLES[scene]?.[intensity] ?? {};
    return [
      ...particles("drop", counts.drop ?? 0, scene),
      ...particles("flake", counts.flake ?? 0, scene),
      ...particles("hail", hail ? 30 : 0, scene),
    ];
  }, [scene, intensity, hail]);

  const cloudLayer = useMemo(() => clouds(CLOUDS[scene] ?? 0), [scene]);
  const starry = time === "night" && (scene === "clear" || scene === "partly");
  const sunny = scene === "clear" || scene === "partly";

  return (
    <div className="sky" aria-hidden>
      {sunny && <div className="sky__glow" />}
      {starry && <div className="sky__stars" />}
      {cloudLayer.length > 0 && <div className="sky__clouds">{cloudLayer}</div>}
      {scene === "fog" && (
        <div className="sky__fog">
          <span />
          <span />
          <span />
        </div>
      )}
      {precip.length > 0 && <div className="sky__precip">{precip}</div>}
      {scene === "storm" && <div className="sky__flash" />}
    </div>
  );
}
