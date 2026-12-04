import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

const BADGES = {
  wikipedia: { label: "Wikipedia", icon: "📖", color: "bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200" },
  hackernews: { label: "Hacker News", icon: "🟧", color: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300" },
  github: { label: "GitHub", icon: "🐙", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300" },
  books: { label: "Books", icon: "📚", color: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300" },
};

export default function ResultCard({ result, active, index = 0 }) {
  const ref = useRef(null);
  const badge = BADGES[result.source];

  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <motion.a
      ref={ref}
      href={result.url}
      target="_blank"
      rel="noopener noreferrer"
      data-result
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index, 10) * 0.03 }}
      className={`block rounded-xl border p-4 transition-colors ${
        active
          ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500 dark:bg-blue-950/40"
          : "border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900"
      }`}
    >
      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${badge?.color}`}>
        <span aria-hidden="true">{badge?.icon}</span>
        {badge?.label ?? result.source}
      </span>
      <h2 className="mt-2 text-lg font-semibold text-blue-600 dark:text-blue-400">
        {result.title}
      </h2>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{result.snippet}</p>
    </motion.a>
  );
}