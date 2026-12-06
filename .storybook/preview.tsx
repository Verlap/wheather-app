import type { Decorator, Preview } from "@storybook/react-vite";
import { mocked, sb } from "storybook/test";
import "@fontsource/poppins/300.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "../src/assets/weather-icons/css/weather-icons.min.css";
import "../src/index.css";
import { WMO_CODES } from "../src/api/weatherCodes";
import { WeatherBackground } from "../src/components/WeatherBackground";
import { useNow } from "../src/lib/useNow";
import { FIXED_NOW } from "../src/stories/fixtures";
import { getScene, timeOfDay } from "../src/weather/scenes";

// Reloj fijo para que la hora local y el arco del sol no cambien entre visitas.
sb.mock(import("../src/lib/useNow.ts"), { spy: true });
// La busqueda de ciudades se resuelve en cada historia, sin pegarle a la API.
sb.mock(import("../src/api/openMeteo.ts"), { spy: true });

/**
 * Pinta el mismo cielo que la app detras de cada historia. El codigo WMO y el
 * momento del dia se eligen en la barra de herramientas (o por historia con `globals`).
 * `parameters.stageWidth` fija el ancho maximo del componente; `parameters.sky: false`
 * apaga el decorador (la historia arma su propio fondo).
 */
const withSky: Decorator = (Story, { globals, parameters, viewMode }) => {
  if (parameters.sky === false) return <Story />;
  const isDay = globals.time !== "night";
  const sky = getScene(Number(globals.weatherCode), isDay);
  const time = timeOfDay(isDay);

  return (
    <div
      className="app"
      data-scene={sky.scene}
      data-time={time}
      data-intensity={sky.intensity}
      data-state="ready"
      // `contain: paint` hace que el cielo (position: fixed) quede dentro de la historia,
      // asi en la pagina de Docs cada ejemplo tiene su propio fondo.
      style={{ contain: "paint", minHeight: viewMode === "docs" ? "auto" : undefined }}
    >
      <WeatherBackground scene={sky.scene} time={time} intensity={sky.intensity} hail={sky.hail} />
      {parameters.stageWidth === "none" ? (
        // Pantalla completa: los hijos van directo a la grilla de .app.
        <Story />
      ) : (
        <div style={{ width: "100%", maxWidth: parameters.stageWidth ?? "28rem", marginInline: "auto" }}>
          <Story />
        </div>
      )}
    </div>
  );
};

const preview: Preview = {
  decorators: [withSky],
  parameters: {
    layout: "fullscreen",
    controls: { expanded: true },
    a11y: { test: "todo" },
  },
  globalTypes: {
    weatherCode: {
      description: "Clima del fondo (codigo WMO)",
      toolbar: {
        title: "Clima",
        icon: "cloud",
        items: Object.entries(WMO_CODES).map(([code, label]) => ({ value: code, title: `${code} · ${label}` })),
        dynamicTitle: true,
      },
    },
    time: {
      description: "Dia o noche",
      toolbar: {
        title: "Momento",
        icon: "sun",
        items: [
          { value: "day", title: "Día", icon: "sun" },
          { value: "night", title: "Noche", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { weatherCode: "0", time: "day" },
  beforeEach() {
    mocked(useNow).mockReturnValue(FIXED_NOW);
  },
  tags: ["autodocs"],
};

export default preview;
