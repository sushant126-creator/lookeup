import { useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { SOURCES } from "./lib/sources";
import { useDebounce } from "./hooks/useDebounce";
import ResultCard from "./components/resultcard";
import Tabs from "./components/Tabs";

export default function App() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  const debouncedQuery = useDebounce(query.trim());
  const hasSearched = debouncedQuery.length > 1;

  const queries = useQueries({
    queries: SOURCES.map((source) => ({
      queryKey: [source.id, debouncedQuery],
      queryFn: () => source.search(debouncedQuery),
      enabled: hasSearched,
      retry: false,
    })),
  });

  // Pair each source with its query state
  const states = SOURCES.map((source, i) => ({ source, state: queries[i] }));

  // Counts for the tab badges
  const counts = { all: 0 };
  states.forEach(({ source, state }) => {
    const n = state.data?.length ?? 0;
    counts[source.id] = n;
    counts.all += n;
  });

  // Only the sources for the active tab
  const visible = states.filter(
    ({ source }) => tab === "all" || tab === source.id
  );
  const results = visible.flatMap(({ state }) => state.data ?? []);
  const isFetching = visible.some(({ state }) => state.isFetching);
  const failed = visible
    .filter(({ state }) => state.isError)
    .map(({ source }) => source.label);

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <main className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="text-center text-4xl font-bold">Prism</h1>
        <p className="mt-2 text-center text-gray-500">
          Search everything. Track nothing.
        </p>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search anything…"
          autoFocus
          className="mt-8 w-full rounded-full border border-gray-300 bg-transparent px-5 py-3 text-lg outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700"
        />

        <Tabs active={tab} onChange={setTab} counts={counts} />

        <div className="mt-6 space-y-3">
          {isFetching && <p className="text-gray-500">Searching…</p>}

          {failed.length > 0 && (
            <p className="text-sm text-amber-600">
              Couldn&apos;t load: {failed.join(", ")}. The other sources are
              still shown.
            </p>
          )}

          {hasSearched && !isFetching && results.length === 0 && failed.length === 0 && (
            <p className="text-gray-500">No results found.</p>
          )}

          {results.map((r) => (
            <ResultCard key={`${r.source}-${r.id}`} result={r} />
          ))}
        </div>
      </main>
    </div>
  );
}
