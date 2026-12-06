import type { Meta, StoryObj } from "@storybook/react-vite";
import { WeatherBackground } from "./WeatherBackground";

/**
 * Fondo animado. Los colores del cielo salen de `.app[data-scene][data-time]`,
 * asi que la historia arma ese contenedor con los mismos args.
 */
const meta = {
  title: "Componentes/WeatherBackground",
  component: WeatherBackground,
  parameters: { sky: false },
  args: { scene: "clear", time: "day", intensity: "moderate", hail: false },
  argTypes: {
    scene: {
      control: "select",
      options: ["clear", "partly", "cloudy", "fog", "drizzle", "rain", "sleet", "snow", "storm"],
    },
    time: { control: "inline-radio", options: ["day", "night"] },
    intensity: { control: "inline-radio", options: ["light", "moderate", "heavy"] },
  },
  render: (args, { viewMode }) => (
    <div
      className="app"
      data-scene={args.scene}
      data-time={args.time}
      data-intensity={args.intensity}
      style={{ contain: "paint", minHeight: viewMode === "docs" ? "22rem" : undefined }}
    >
      <WeatherBackground {...args} />
    </div>
  ),
} satisfies Meta<typeof WeatherBackground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Despejado: Story = {};

export const NocheEstrellada: Story = {
  args: { time: "night" },
};

export const ParcialmenteNublado: Story = {
  args: { scene: "partly" },
};

export const Niebla: Story = {
  args: { scene: "fog" },
};

export const LluviaFuerte: Story = {
  args: { scene: "rain", intensity: "heavy" },
};

export const Aguanieve: Story = {
  args: { scene: "sleet" },
};

export const Nieve: Story = {
  args: { scene: "snow", intensity: "heavy" },
};

export const TormentaConGranizo: Story = {
  args: { scene: "storm", intensity: "heavy", hail: true, time: "night" },
};
