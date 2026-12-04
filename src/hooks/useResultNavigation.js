import { useEffect, useState } from "react";

export function useResultNavigation(results, searchRef) {
  // A string that changes whenever the result list changes
  const key = results.map((r) => `${r.source}-${r.id}`).join("|");

  const [nav, setNav] = useState({ key, index: -1 });

  // If the list changed, the old highlight no longer applies
  const index = nav.key === key ? nav.index : -1;

  useEffect(() => {
    function onKeyDown(e) {
      const typing = document.activeElement === searchRef.current;

      // "/" focuses the search box
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(e.target.tagName)) {
        e.preventDefault();
        searchRef.current?.focus();
        return;
      }

      if (results.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setNav({ key, index: Math.min(index + 1, results.length - 1) });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setNav({ key, index: Math.max(index - 1, 0) });
      } else if (e.key === "Enter" && index >= 0 && typing) {
        e.preventDefault();
        window.open(results[index].url, "_blank", "noopener,noreferrer");
      } else if (e.key === "Escape") {
        setNav({ key, index: -1 });
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [results, index, key, searchRef]);

  return index;
}