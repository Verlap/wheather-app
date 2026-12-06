import type { Meta, StoryObj } from "@storybook/react-vite";
import { daily, emptyForecast } from "../stories/fixtures";
import { DailyForecast } from "./DailyForecast";

const meta = {
  title: "Componentes/DailyForecast",
  component: DailyForecast,
  parameters: { stageWidth: "24rem" },
  args: { days: daily },
} satisfies Meta<typeof DailyForecast>;

export default meta;
type Story = StoryObj<typeof meta>;

/** La barra ubica el min/max de cada dia dentro del rango de toda la semana. */
export const Default: Story = {};

export const TresDias: Story = {
  args: { days: daily.slice(0, 3) },
};

/** Todos los dias con la misma temperatura: la barra no debe romperse. */
export const RangoPlano: Story = {
  args: { days: daily.map((d) => ({ ...d, min: 18, max: 18 })) },
};

export const AlgunosSinDatos: Story = {
  args: { days: daily.map((d, i) => (i % 3 === 2 ? { ...d, min: null, max: null, code: null } : d)) },
};

export const SinDatos: Story = {
  args: { days: emptyForecast.daily },
};
