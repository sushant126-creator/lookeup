import { useEffect, useRef, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { SOURCES } from "./lib/sources";
import { useDebounce } from "./hooks/useDebounce";
import { useResultNavigation } from "./hooks/useResultNavigation";
import { useStore } from "./store/useStore";
import ResultCard from "./components/ResultCard";
import Tabs from "./components/Tabs";
import ThemeToggle from "./components/ThemeToggle";
import SettingsPanel from "./components/SettingsPanel";
import RecentSearches from "./components/RecentSearches";
import CommandPalette from "./components/CommandPalette";
import Logo from "./components/Logo";
import skeletonCard from "./components/SkeletonCard";
export default function App() {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("all");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const searchRef = useRef(null);

  const theme = useStore((s) => s.theme);
  const history = useStore((s) => s.history);
  const enabledSources = useStore((s) => s.enabledSources);
  const addHistory = useStore((s) => s.addHistory);
  const clearHistory = useStore((s) => s.clearHistory);
  const toggleTheme = useStore((s) => s.toggleTheme);
  const toggleSource = useStore((s) => s.toggleSource);

  const debouncedQuery = useDebounce(query.trim());
  const hasSearched = debouncedQuery.length > 1;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  // Ctrl+K / Cmd+K opens the palette
  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeSources = SOURCES.filter((s) => enabledSources.includes(s.id));
  const activeTab = tab === "all" || enabledSources.includes(tab) ? tab : "all";

  const queries = useQueries({
    queries: activeSources.map((source) => ({
      queryKey: [source.id, debouncedQuery],
      queryFn: () => source.search(debouncedQuery),
      enabled: hasSearched,
      retry: false,
    })),
  });

  const states = activeSources.map((source, i) => ({ source, state: queries[i] }));

  const counts = { all: 0 };
  states.forEach(({ source, state }) => {
    const n = state.data?.length ?? 0;
    counts[source.id] = n;
    counts.all += n;
  });

  const visible = states.filter(
    ({ source }) => activeTab === "all" || activeTab === source.id
  );
  const results = visible.flatMap(({ state }) => state.data ?? []);
  const isFetching = visible.some(({ state }) => state.isFetching);
  const failed = visible
    .filter(({ state }) => state.isError)
    .map(({ source }) => source.label);

  const activeIndex = useResultNavigation(results, searchRef);

  function handleSubmit(e) {
    e.preventDefault();
    addHistory(query);
  }

  function pickHistory(term) {
    setQuery(term);
    addHistory(term);
  }

  // Everything the palette can do
  const commands = [
    { id: "focus", label: "Focus search box", hint: "/", action: () => searchRef.current?.focus() },
    { id: "theme", label: "Toggle dark / light mode", action: toggleTheme },
    { id: "tab-all", label: "Show all results", action: () => setTab("all") },
    ...activeSources.map((s) => ({
      id: `tab-${s.id}`,
      label: `Show only ${s.label}`,
      action: () => setTab(s.id),
    })),
    ...SOURCES.map((s) => ({
      id: `toggle-${s.id}`,
      label: `${enabledSources.includes(s.id) ? "Turn off" : "Turn on"} ${s.label}`,
      action: () => toggleSource(s.id),
    })),
    ...history.map((term) => ({
      id: `history-${term}`,
      label: `Search: ${term}`,
      hint: "recent",
      action: () => pickHistory(term),
    })),
    { id: "clear", label: "Clear search history", action: clearHistory },
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <main className="mx-auto max-w-2xl px-4 py-8">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => setPaletteOpen(true)}
            className="rounded-full border border-gray-300 px-3 py-1.5 text-sm text-gray-500 transition hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
          >
            Ctrl K
          </button>
          <ThemeToggle />
          <SettingsPanel />
        </div>

        <div className="mt-8 flex items-center justify-center gap-3">
  <Logo size={40} />
  <h1 className="text-4xl font-bold">LookeUp</h1>
</div>
        <p className="mt-2 text-center text-gray-500">
          Search everything. Track nothing.
        </p>

       <form role="search" onSubmit={handleSubmit}>
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            
            placeholder="Search anything…  (press / to focus)"
            aria-label="Search"
            autoFocus
            className="mt-8 w-full rounded-full border border-gray-300 bg-transparent px-5 py-3 text-lg outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-700"
          />
        </form>
        <p className="sr-only" aria-live="polite">
  {hasSearched && !isFetching ? `${results.length} results found` : ""}
</p>

        {!hasSearched && <RecentSearches onPick={pickHistory} />}

        {hasSearched && (
          <Tabs
            sources={activeSources}
            active={activeTab}
            onChange={setTab}
            counts={counts}
          />
        )}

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

          {results.map((r, i) => (
            <ResultCard
              key={`${r.source}-${r.id}`}
              result={r}
              active={i === activeIndex}
            />
          ))}
        </div>

        {results.length > 0 && (
          <p className="mt-8 text-center text-xs text-gray-400">
            ↑ ↓ to move · Enter to open · Esc to clear · Ctrl K for commands
          </p>
        )}
      </main>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        commands={commands}
      />
    </div>
  );
}