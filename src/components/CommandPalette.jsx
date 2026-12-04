import { useMemo, useRef, useState } from "react";

export default function CommandPalette({ open, onClose, commands }) {
  if (!open) return null;
  return <PaletteInner onClose={onClose} commands={commands} />;
}

function PaletteInner({ onClose, commands }) {
  const [filter, setFilter] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef(null);

  const filtered = useMemo(
    () => commands.filter((c) => c.label.toLowerCase().includes(filter.toLowerCase())),
    [commands, filter]
  );

  function run(cmd) {
    cmd.action();
    onClose();
  }

  function onKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => filtered.length === 0 ? -1 : Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && filtered[index]) {
      e.preventDefault();
      run(filtered[index]);
    } else if (e.key === "Escape") {
      onClose();
    }
  }

  return (
    // ...same JSX as before, with two changes:
    // 1. on the <input>, replace onChange with:
    //      onChange={(e) => { setFilter(e.target.value); setIndex(0); }}
    // 2. add autoFocus to the <input>
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[15vh]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900"
      >
        <input
          ref={inputRef}
          autoFocus
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setIndex(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Type a command…"
          aria-label="Command"
          className="w-full border-b border-gray-200 bg-transparent px-4 py-3 outline-none dark:border-gray-700"
        />
        <ul className="max-h-72 overflow-y-auto p-2">
          {filtered.length === 0 && (
            <li className="px-3 py-2 text-sm text-gray-500">No commands found.</li>
          )}
          {filtered.map((cmd, i) => (
            <li key={cmd.id}>
              <button
                onClick={() => run(cmd)}
                onMouseEnter={() => setIndex(i)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${
                  i === index ? "bg-blue-600 text-white" : ""
                }`}
              >
                <span>{cmd.label}</span>
                {cmd.hint && <span className="text-xs opacity-60">{cmd.hint}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}