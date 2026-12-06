import type { Meta, StoryObj } from "@storybook/react-vite";
import { emptyForecast, forecast, longNameCity, santiago } from "../stories/fixtures";
import { CurrentWeather } from "./CurrentWeather";

const meta = {
  title: "Componentes/CurrentWeather",
  component: CurrentWeather,
  parameters: { stageWidth: "40rem" },
  args: { city: santiago, forecast },
  globals: { weatherCode: "1" },
} satisfies Meta<typeof CurrentWeather>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Noche: Story = {
  args: {
    forecast: { ...forecast, current: { ...forecast.current, code: 0, isDay: false, temperature: 14.2 } },
  },
  globals: { weatherCode: "0", time: "night" },
};

export const Lluvia: Story = {
  args: {
    forecast: { ...forecast, current: { ...forecast.current, code: 63, temperature: 11, humidity: 94 } },
  },
  globals: { weatherCode: "63" },
};

/** La API puede no traer region ni pais. */
export const SinRegion: Story = {
  args: { city: { ...santiago, admin1: undefined, country: undefined } },
};

export const NombreLargo: Story = {
  args: { city: longNameCity },
};

/** Todos los valores en null: se muestran como "—". */
export const SinDatos: Story = {
  args: { forecast: emptyForecast },
};
