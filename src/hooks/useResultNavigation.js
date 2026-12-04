import { useEffect, useState } from "react";

export function useResultNavigation(results, searchRef) {
  const [nav, setNav] = useState({ index: -1, results });

  // If the results changed, the old highlight no longer applies
  const index = nav.results === results ? nav.index : -1;

  const setIndex = (updater) =>
    setNav((prev) => {
      const current = prev.results === results ? prev.index : -1;
      const next = typeof updater === "function" ? updater(current) : updater;
      return { index: next, results };
    });

  useEffect(() => {
    function onKeyDown(e) {
      const typing = document.activeElement === searchRef.current;

      if (e.key === "/" && !typing && !["INPUT", "TEXTAREA"].includes(e.target.tagName)) {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }

      if (results.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setIndex((i) => Math.min(i + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && index >= 0 && typing) {
        e.preventDefault();
        window.open(results[index].url, "_blank", "noopener,noreferrer");
      } else if (e.key === "Escape") {
        setIndex(-1);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [results, index, searchRef]);

  return index;
}