import { SOURCES } from "../lib/sources";

export default function Tabs({ active, onChange, counts }) {
  const tabs = [{ id: "all", label: "All" }, ...SOURCES];

  return (
    <div className="mt-6 flex flex-wrap gap-2" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={`rounded-full px-4 py-1.5 text-sm transition ${
            active === tab.id
              ? "bg-blue-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
          }`}
        >
          {tab.label}
          {counts[tab.id] > 0 && (
            <span className="ml-1.5 opacity-70">{counts[tab.id]}</span>
          )}
        </button>
      ))}
    </div>
  );
}