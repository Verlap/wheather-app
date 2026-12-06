import type { Meta, StoryObj } from "@storybook/react-vite";
import { Attribution } from "./Attribution";

/** Atribucion obligatoria por la licencia CC BY 4.0 de Open-Meteo. */
const meta = {
  title: "Componentes/Attribution",
  component: Attribution,
} satisfies Meta<typeof Attribution>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
