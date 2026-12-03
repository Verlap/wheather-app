import { useEffect, useId, useState } from "react";
import { searchCity, type GeoResult } from "../api/openMeteo";

const DEBOUNCE_MS = 400;
const MIN_QUERY = 2;

interface Props {
  onSelect: (city: GeoResult) => void;
  autoFocus?: boolean;
}

export function SearchBar({ onSelect, autoFocus }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listId = useId();

  // Busqueda de ciudades con debounce
  useEffect(() => {
    const name = query.trim();
    if (name.length < MIN_QUERY) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      setError(null);
      try {
        setResults(await searchCity(name, { signal: controller.signal }));
      } catch (err) {
        if (!controller.signal.aborted) setError((err as Error).message);
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const select = (city: GeoResult) => {
    onSelect(city);
    setResults([]);
    setQuery("");
  };

  // Con menos de MIN_QUERY caracteres no se busca: no mostrar resultados viejos.
  const hasQuery = query.trim().length >= MIN_QUERY;
  const visibleResults = hasQuery ? results : [];
  let status: string | null = null;
  if (hasQuery && searching) status = "Buscando…";
  else if (hasQuery && error) status = error;
  else if (hasQuery && visibleResults.length === 0) status = "No encontramos esa ciudad. Revisa cómo está escrita.";

  return (
    <div className="search">
      <label className="visually-hidden" htmlFor={`${listId}-input`}>
        Buscar ciudad
      </label>
      <input
        id={`${listId}-input`}
        className="search__input"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") setQuery("");
        }}
        placeholder="Buscar ciudad"
        autoComplete="off"
        autoFocus={autoFocus}
        aria-controls={listId}
      />
      {(status || visibleResults.length > 0) && (
        <div className="search__popover" id={listId}>
          {status && (
            <p className="search__status" role={error ? "alert" : "status"}>
              {status}
            </p>
          )}
          {visibleResults.length > 0 && (
            <ul className="search__results">
              {visibleResults.map((r) => (
                <li key={r.id}>
                  <button type="button" className="search__result" onClick={() => select(r)}>
                    <span className="search__name">{r.name}</span>
                    <span className="search__region">
                      {[r.admin1, r.country].filter(Boolean).join(", ")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <span className="visually-hidden" aria-live="polite">
        {hasQuery && !searching && visibleResults.length > 0
          ? `${visibleResults.length} ${visibleResults.length === 1 ? "resultado" : "resultados"}`
          : ""}
      </span>
    </div>
  );
}
