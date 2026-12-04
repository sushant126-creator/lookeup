import { motion } from "framer-motion";

export default function Tabs({ sources, active, onChange, counts }) {
  const tabs = [{ id: "all", label: "All" }, ...sources];

  return (
    <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter results by source">
      {tabs.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`relative rounded-full px-4 py-1.5 text-sm transition-colors ${
              isActive
                ? "text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="active-tab"
                className="absolute inset-0 rounded-full bg-blue-600"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative">
              {tab.label}
              {counts[tab.id] > 0 && (
                <span className="ml-1.5 opacity-70">{counts[tab.id]}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}