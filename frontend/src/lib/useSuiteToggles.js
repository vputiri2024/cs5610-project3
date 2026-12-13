import { useState } from "react";

export default function useSuiteToggles(groups) {
  const [open, setOpen] = useState(
    () => new Set(groups.filter((g) => g.failing).map((g) => g.suite)),
  );

  function toggle(suite) {
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(suite)) next.delete(suite);
      else next.add(suite);
      return next;
    });
  }

  return {
    isOpen: (suite) => open.has(suite),
    toggle,
    expandAll: () => setOpen(new Set(groups.map((g) => g.suite))),
    collapseAll: () => setOpen(new Set()),
  };
}
