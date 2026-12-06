import type { Meta, StoryObj } from "@storybook/react-vite";
import { emptyForecast, hourly } from "../stories/fixtures";
import { HourlyStrip } from "./HourlyStrip";

/** En la app va dentro de un panel con titulo; la historia lo reproduce. */
const meta = {
  title: "Componentes/HourlyStrip",
  component: HourlyStrip,
  parameters: { stageWidth: "48rem" },
  args: { hours: hourly },
  decorators: [
    (Story) => (
      <section className="panel hours-panel" aria-labelledby="hours-title">
        <h2 id="hours-title" className="panel__title">
          Próximas horas
        </h2>
        <Story />
      </section>
    ),
  ],
} satisfies Meta<typeof HourlyStrip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** La probabilidad de lluvia solo aparece desde el 20 %. */
export const Default: Story = {};

export const SinLluvia: Story = {
  args: { hours: hourly.map((h) => ({ ...h, rainProbability: 0 })) },
};

export const PocasHoras: Story = {
  args: { hours: hourly.slice(0, 4) },
};

export const SinDatos: Story = {
  args: { hours: emptyForecast.hourly },
};
