import { useStore } from "../store/useStore";

export default function RecentSearches({ onPick }) {
  const history = useStore((s) => s.history);
  const removeHistory = useStore((s) => s.removeHistory);
  const clearHistory = useStore((s) => s.clearHistory);

  if (history.length === 0) return null;

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          Recent searches
        </p>
        <button
          onClick={clearHistory}
          className="text-xs text-gray-500 underline hover:text-red-500"
        >
          Clear all
        </button>
      </div>

      <ul className="mt-2 flex flex-wrap gap-2">
        {history.map((term) => (
          <li
            key={term}
            className="flex items-center rounded-full bg-gray-100 text-sm dark:bg-gray-800"
          >
            <button onClick={() => onPick(term)} className="py-1.5 pl-4 pr-2">
              {term}
            </button>
            <button
              onClick={() => removeHistory(term)}
              aria-label={`Remove ${term} from history`}
              className="py-1.5 pl-1 pr-3 text-gray-400 hover:text-red-500"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}