import type { Meta, StoryObj } from "@storybook/react-vite";
import { Attribution } from "../components/Attribution";
import { CurrentWeather } from "../components/CurrentWeather";
import { DailyForecast } from "../components/DailyForecast";
import { type AirState, DetailsPanel } from "../components/DetailsPanel";
import { HourlyStrip } from "../components/HourlyStrip";
import { SearchBar } from "../components/SearchBar";
import { air, forecast, santiago } from "./fixtures";

/** Los componentes juntos, con la grilla de la app y datos de ejemplo (sin llamadas a la API). */
function Screen({ airState }: { airState: AirState }) {
  return (
    <>
      <header className="app__search">
        <SearchBar onSelect={() => {}} />
      </header>
      <main className="app__main">
        <CurrentWeather city={santiago} forecast={forecast} />
        <section className="panel hours-panel" aria-labelledby="hours-title">
          <h2 id="hours-title" className="panel__title">
            Próximas horas
          </h2>
          <HourlyStrip hours={forecast.hourly} />
        </section>
        <DailyForecast days={forecast.daily} />
        <DetailsPanel forecast={forecast} air={airState} />
      </main>
      <Attribution />
    </>
  );
}

const meta = {
  title: "Pantallas/Clima",
  component: Screen,
  parameters: { stageWidth: "none" },
  args: { airState: { status: "ready", data: air(42) } },
  globals: { weatherCode: "1" },
  tags: ["!autodocs"],
} satisfies Meta<typeof Screen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Completa: Story = {};
