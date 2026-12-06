import type { Meta, StoryObj } from "@storybook/react-vite";
import { WMO_CODES } from "../api/weatherCodes";
import { WeatherIcon } from "./WeatherIcon";

const codes = Object.keys(WMO_CODES).map(Number);

const meta = {
  title: "Componentes/WeatherIcon",
  component: WeatherIcon,
  args: { code: 0, isDay: true },
  argTypes: {
    code: { control: "select", options: [...codes, null, 1234] },
  },
  decorators: [(Story) => <div style={{ fontSize: "4rem", textAlign: "center" }}><Story /></div>],
} satisfies Meta<typeof WeatherIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Despejado: Story = {};

export const Noche: Story = {
  args: { code: 0, isDay: false },
  globals: { time: "night" },
};

export const Tormenta: Story = {
  args: { code: 95 },
  globals: { weatherCode: "95" },
};

/** Sin dato o codigo desconocido: muestra "N/A" y lo anuncia como "Sin datos". */
export const SinDatos: Story = {
  args: { code: null },
};

/** Todos los codigos WMO, de dia y de noche. */
export const Catalogo: Story = {
  parameters: { stageWidth: "60rem" },
  render: () => (
    <ul
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(10rem, 1fr))",
        gap: "1rem",
        fontSize: "0.8rem",
        textAlign: "center",
      }}
    >
      {codes.map((code) => (
        <li key={code} className="panel" style={{ padding: "0.75rem" }}>
          <div style={{ fontSize: "2rem", display: "flex", justifyContent: "center", gap: "1rem" }}>
            <WeatherIcon code={code} />
            <WeatherIcon code={code} isDay={false} />
          </div>
          <strong>{code}</strong> · {WMO_CODES[code]}
        </li>
      ))}
    </ul>
  ),
};
