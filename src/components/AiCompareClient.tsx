"use client";

import { useMemo, useState } from "react";
import { COMPARISONS } from "@/data/fieldGuide";

export function AiCompareClient() {
  const [activeCompareId, setActiveCompareId] = useState(COMPARISONS[0].id);

  const activeComparison = useMemo(
    () => COMPARISONS.find((c) => c.id === activeCompareId) ?? COMPARISONS[0],
    [activeCompareId]
  );

  return (
    <div className="compare-shell">
      <div className="compare-tabs" role="tablist" aria-label="Concept comparisons">
        {COMPARISONS.map((comp) => {
          const isActive = comp.id === activeCompareId;
          return (
            <button
              key={comp.id}
              type="button"
              className={`compare-tab-btn ${isActive ? "is-active" : ""}`}
              onClick={() => setActiveCompareId(comp.id)}
              role="tab"
              aria-selected={isActive}
            >
              {comp.title}
            </button>
          );
        })}
      </div>

      <div className="compare-content" role="tabpanel">
        <h2 className="compare-title">{activeComparison.title}</h2>
        <p className="compare-subtitle">{activeComparison.subtitle}</p>

        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th scope="col">Dimension</th>
                {activeComparison.columns.map((col) => (
                  <th key={col} scope="col">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {activeComparison.rows.map((row) => (
                <tr key={row.dimension}>
                  <th scope="row" className="compare-dim-cell">
                    {row.dimension}
                  </th>
                  {row.values.map((val, idx) => (
                    <td key={idx}>{val}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
