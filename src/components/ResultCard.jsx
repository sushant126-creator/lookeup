export default function ResultCard({ result }) {
  return (
    <a
      href={result.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-xl border border-gray-200 p-4 transition hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900"
    >
      <p className="text-xs uppercase tracking-wide text-gray-500">{result.source}</p>
      <h2 className="mt-1 text-lg font-semibold text-blue-600 dark:text-blue-400">
        {result.title}
      </h2>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{result.snippet}…</p>
    </a>
  );
}