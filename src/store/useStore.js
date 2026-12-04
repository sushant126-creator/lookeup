import { create } from "zustand";
import { persist } from "zustand/middleware";

const ALL_SOURCES = ["wikipedia", "hackernews", "github", "books"];
const MAX_HISTORY = 10;

const systemTheme = () =>
  window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";

export const useStore = create(
  persist(
    (set) => ({
      theme: systemTheme(),
      history: [],
      enabledSources: ALL_SOURCES,

      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),

      addHistory: (term) =>
        set((s) => {
          const clean = term.trim();
          if (clean.length < 2) return s;
          const rest = s.history.filter(
            (h) => h.toLowerCase() !== clean.toLowerCase()
          );
          return { history: [clean, ...rest].slice(0, MAX_HISTORY) };
        }),

      removeHistory: (term) =>
        set((s) => ({ history: s.history.filter((h) => h !== term) })),

      clearHistory: () => set({ history: [] }),

      toggleSource: (id) =>
        set((s) => {
          const on = s.enabledSources.includes(id);
          if (on && s.enabledSources.length === 1) return s; // keep at least one
          return {
            enabledSources: on
              ? s.enabledSources.filter((x) => x !== id)
              : [...s.enabledSources, id],
          };
        }),
    }),
    { name: "LookeUp-storage" } // localStorage key
   
  )
);