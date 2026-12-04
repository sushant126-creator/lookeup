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
import SkeletonCard from "./components/SkeletonCard";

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
      {/* HERO: nav + heading + search */}
      <section className="hero-bg text-white">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-8">
            <a href="/" className="flex items-center gap-2">
              <Logo size={30} />
              <span className="text-xl font-bold tracking-tight">LookeUp</span>
            </a>
            <div className="hidden gap-6 text-sm font-medium tracking-wide md:flex">
              <a href="/" className="text-white/70 hover:text-white">SEARCH</a>
              <a href="#sources" className="hover:text-white/80">SOURCES</a>
              <a href="#about" className="hover:text-white/80">ABOUT</a>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPaletteOpen(true)}
              className="rounded-full border border-white/30 px-3 py-1.5 text-sm text-white/90 transition hover:bg-white/10"
            >
              Ctrl K
            </button>
            <ThemeToggle />
            <SettingsPanel />
          </div>
        </nav>

        <div
          className={`relative mx-auto max-w-5xl px-6 text-center transition-all duration-300 ${
            hasSearched ? "pb-8 pt-4" : "pb-12 pt-14"
          }`}
        >
          {!hasSearched && (
            <div className="pointer-events-none absolute right-6 top-10 hidden opacity-90 lg:block">
              <Logo size={120} />
            </div>
          )}

          <h1
            className={`font-serif font-semibold tracking-tight transition-all duration-300 ${
              hasSearched ? "text-3xl" : "text-5xl"
            }`}
          >
            Search everything
          </h1>
          <p className="mt-2 text-sm text-white/70">
            Wikipedia, Hacker News, GitHub and Books in one search. Track nothing.
          </p>

          <form
            role="search"
            onSubmit={handleSubmit}
            className="relative mx-auto mt-8 max-w-2xl"
          >
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search anything…  (press / to focus)"
              aria-label="Search"
              autoFocus
              className="w-full rounded-lg bg-white py-3.5 pl-5 pr-14 text-base text-gray-900 shadow-lg outline-none placeholder:text-gray-400 focus:ring-4 focus:ring-white/30"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-gray-400 transition hover:text-blue-600"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
            </button>
          </form>

          <p className="sr-only" aria-live="polite">
            {hasSearched && !isFetching ? `${results.length} results found` : ""}
          </p>
        </div>

        {!hasSearched && (
          <div className="mx-auto grid max-w-5xl gap-8 px-6 pb-14 text-center md:grid-cols-3 md:divide-x md:divide-white/20">
            <div>
              <h2 className="font-semibold">Example searches</h2>
              <p className="mt-2 text-sm text-white/80">
                {["react", "black holes", "rust", "dune"].map((term, i) => (
                  <span key={term}>
                    {i > 0 && ", "}
                    <button
                      onClick={() => setQuery(term)}
                      className="underline decoration-white/40 underline-offset-2 hover:decoration-white"
                    >
                      {term}
                    </button>
                  </span>
                ))}
              </p>
            </div>

            <div id="sources">
              <h2 className="font-semibold">Sources</h2>
              <p className="mt-2 text-sm text-white/80">
                Wikipedia, Hacker News, GitHub and Open Library
              </p>
            </div>

            <div id="about">
              <h2 className="font-semibold">Privacy</h2>
              <p className="mt-2 text-sm text-white/80">
                No accounts. Searches stay in your browser.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* RESULTS AREA */}
      <main className="mx-auto max-w-2xl px-4 py-8">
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
          {isFetching && results.length === 0 && (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          )}

          {isFetching && results.length > 0 && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Loading more sources…
            </p>
          )}

          {failed.length > 0 && (
            <p className="text-sm text-amber-600">
              Couldn&apos;t load: {failed.join(", ")}. The other sources are still shown.
            </p>
          )}

          {hasSearched && !isFetching && results.length === 0 && failed.length === 0 && (
            <p className="text-gray-500">No results found.</p>
          )}

          {results.map((r, i) => (
            <ResultCard
              key={`${r.source}-${r.id}`}
              result={r}
              index={i}
              active={i === activeIndex}
            />
          ))}
        </div>

        {results.length > 0 && (
          <p className="mt-8 text-center text-xs text-gray-500 dark:text-gray-400">
            ↑ ↓ to move · Enter to open · Esc to clear · Ctrl K for commands
          </p>
        )}

        <footer className="mt-16 border-t border-gray-200 pt-6 text-center text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
          No accounts, no tracking. Searches and settings stay in your browser.
        </footer>
      </main>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        commands={commands}
      />
    </div>
  );
}