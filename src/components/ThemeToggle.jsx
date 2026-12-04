import { useStore } from "../store/useStore";

export default function ThemeToggle() {
  const theme = useStore((s) => s.theme);
  const toggleTheme = useStore((s) => s.toggleTheme);

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
className="rounded-full border border-white/30 px-3 py-1.5 text-sm text-white transition hover:bg-white/10"    >
      {theme === "dark" ? "☀️" : "🌙"}
    </button>
  );
}