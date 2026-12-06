import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, mocked, userEvent, within } from "storybook/test";
import { searchCity } from "../api/openMeteo";
import { cities, longNameCity } from "../stories/fixtures";
import { SearchBar } from "./SearchBar";

/**
 * `searchCity` esta mockeado: cada historia decide que responde la "API".
 * Escribe en el campo para ver los estados (busca desde 2 letras, con 400 ms de espera).
 */
const meta = {
  title: "Componentes/SearchBar",
  component: SearchBar,
  parameters: { stageWidth: "32rem" },
  args: { onSelect: fn() },
  decorators: [
    // Espacio para el popover, que es absoluto y no empuja el contenido.
    (Story) => (
      <div style={{ minHeight: "22rem" }}>
        <Story />
      </div>
    ),
  ],
  beforeEach() {
    mocked(searchCity).mockResolvedValue(cities);
  },
} satisfies Meta<typeof SearchBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ConResultados: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("searchbox", { name: "Buscar ciudad" }), "Santiago");
    await expect(await canvas.findByText("Santiago de Compostela")).toBeInTheDocument();
    await expect(searchCity).toHaveBeenCalledWith("Santiago", expect.anything());
  },
};

export const SeleccionarCiudad: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("searchbox", { name: "Buscar ciudad" });
    await userEvent.type(input, "Santiago");
    await userEvent.click(await canvas.findByRole("button", { name: /Santiago de Cuba/ }));
    await expect(args.onSelect).toHaveBeenCalledWith(cities[3]);
    await expect(input).toHaveValue("");
  },
};

/** Un nombre largo sin espacios debe partirse dentro del popover. */
export const NombreLargo: Story = {
  beforeEach() {
    mocked(searchCity).mockResolvedValue([longNameCity, ...cities.slice(0, 2)]);
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("searchbox"), "Llanfair");
    await expect(await canvas.findByText(longNameCity.name)).toBeInTheDocument();
  },
};

export const Buscando: Story = {
  beforeEach() {
    // Nunca resuelve: queda en "Buscando…".
    mocked(searchCity).mockReturnValue(new Promise(() => {}));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("searchbox"), "Santiago");
    await expect(await canvas.findByText("Buscando…")).toBeInTheDocument();
  },
};

export const SinResultados: Story = {
  beforeEach() {
    mocked(searchCity).mockResolvedValue([]);
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("searchbox"), "Xyzzy");
    await expect(await canvas.findByText(/No encontramos esa ciudad/)).toBeInTheDocument();
  },
};

export const ErrorDeApi: Story = {
  beforeEach() {
    mocked(searchCity).mockRejectedValue(new Error("Open-Meteo: Limite de llamadas excedido, intenta en unos minutos"));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("searchbox"), "Santiago");
    await expect(await canvas.findByRole("alert")).toHaveTextContent(/Limite de llamadas/);
  },
};
