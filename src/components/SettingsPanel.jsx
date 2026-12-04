import { useState } from "react";
import { SOURCES } from "../lib/sources";
import { useStore } from "../store/useStore";

export default function SettingsPanel() {
  const [open, setOpen] = useState(false);
  const enabledSources = useStore((s) => s.enabledSources);
  const toggleSource = useStore((s) => s.toggleSource);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Settings"
        className="rounded-full border border-gray-300 px-3 py-1.5 text-sm transition hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
      >
        ⚙️
      </button>

      {open && (
        <div className="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-4 shadow-lg dark:border-gray-700 dark:bg-gray-900">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Sources
          </p>
          {SOURCES.map((source) => (
            <label
              key={source.id}
              className="flex cursor-pointer items-center gap-2 py-1 text-sm"
            >
              <input
                type="checkbox"
                checked={enabledSources.includes(source.id)}
                onChange={() => toggleSource(source.id)}
              />
              {source.label}
            </label>
          ))}
          <p className="mt-2 text-xs text-gray-500">
            At least one source stays on.
          </p>
        </div>
      )}
    </div>
  );
}
