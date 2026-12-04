export default function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse rounded-xl border border-gray-200 p-4 dark:border-gray-800"
    >
      <div className="h-5 w-24 rounded-full bg-gray-200 dark:bg-gray-800" />
      <div className="mt-3 h-6 w-3/4 rounded bg-gray-200 dark:bg-gray-800" />
      <div className="mt-3 h-4 w-full rounded bg-gray-200 dark:bg-gray-800" />
    </div>
  );
}