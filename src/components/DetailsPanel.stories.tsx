import type { Meta, StoryObj } from "@storybook/react-vite";
import { air, emptyForecast, forecast } from "../stories/fixtures";
import { DetailsPanel } from "./DetailsPanel";

const meta = {
  title: "Componentes/DetailsPanel",
  component: DetailsPanel,
  parameters: { stageWidth: "24rem" },
  args: { forecast, air: { status: "ready", data: air(42) } },
  globals: { weatherCode: "1" },
} satisfies Meta<typeof DetailsPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const CargandoAire: Story = {
  args: { air: { status: "loading" } },
};

export const ErrorAire: Story = {
  args: { air: { status: "error" } },
};

/** La API respondio pero sin indice. */
export const AireSinIndice: Story = {
  args: { air: { status: "ready", data: air(null, null) } },
};

export const AireModerado: Story = {
  args: { air: { status: "ready", data: air(78, 24.1) } },
};

export const AireDanino: Story = {
  args: { air: { status: "ready", data: air(172, 96.3) } },
};

/** Por encima de 300 el marcador queda al final de la escala. */
export const AirePeligroso: Story = {
  args: { air: { status: "ready", data: air(420, 310) } },
};

export const SinDatos: Story = {
  args: { forecast: emptyForecast, air: { status: "ready", data: air(null, null) } },
};
