"use client";

import { useEffect, useMemo, useState } from "react";
import { LLD_CATEGORIES, LLD_MODULES, type LldCategory } from "@/data/systemDesign";
import { CodeBlock } from "./CodeBlock";
import { useStudyTutor } from "./StudyTutorProvider";

interface SystemDesignLldClientProps {
  initialModuleId?: string | null;
}

export function SystemDesignLldClient({ initialModuleId = null }: SystemDesignLldClientProps) {
  const { askTutor } = useStudyTutor();
  const [category, setCategory] = useState<LldCategory | "all">("all");
  const [selectedId, setSelectedId] = useState<string>(
    initialModuleId && LLD_MODULES.some((m) => m.id === initialModuleId)
      ? initialModuleId
      : LLD_MODULES[0].id
  );

  useEffect(() => {
    if (initialModuleId && LLD_MODULES.some((m) => m.id === initialModuleId)) {
      setSelectedId(initialModuleId);
      setCategory("all");
    }
  }, [initialModuleId]);

  const visibleModules = useMemo(
    () => (category === "all" ? LLD_MODULES : LLD_MODULES.filter((m) => m.category === category)),
    [category]
  );

  const activeModule = useMemo(
    () => visibleModules.find((m) => m.id === selectedId) ?? visibleModules[0],
    [visibleModules, selectedId]
  );

  return (
    <div className="sd-stack-section">
      <div className="sd-filter-bar" role="tablist" aria-label="Filter LLD modules">
        {LLD_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.id}
            className={`filter-pill ${category === cat.id ? "is-active" : ""}`}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="sd-module-tabs">
        {visibleModules.map((mod, idx) => {
          const isActive = activeModule?.id === mod.id;
          return (
            <button
              key={mod.id}
              type="button"
              className={`sd-module-tab ${isActive ? "is-active" : ""}`}
              onClick={() => setSelectedId(mod.id)}
            >
              <span className="sd-tab-num">{String(idx + 1).padStart(2, "0")}</span>
              <span>{mod.title}</span>
            </button>
          );
        })}
      </div>

      {activeModule && (
        <article className="sd-detail-card">
          <div className="article-meta-row">
            <span className="track-badge badge-indigo">{activeModule.categoryLabel}</span>
            <button
              type="button"
              className="btn-secondary btn-xs"
              onClick={() =>
                askTutor(
                  `Review LLD pattern "${activeModule.title}" with me: explain how its classes collaborate and ask me 1 follow-up refactoring question.`
                )
              }
            >
              Discuss in Study Tutor
            </button>
          </div>

          <h2 className="sd-detail-title">{activeModule.title}</h2>
          <p className="sd-detail-lead">{activeModule.problemStatement}</p>

          <div className="sd-two-col">
            <div className="sd-subpanel">
              <h3 className="sd-subhead">Design Reasoning</h3>
              <ul className="sd-bullet-list">
                {activeModule.designInsights.map((ins, i) => (
                  <li key={i}>{ins}</li>
                ))}
              </ul>
            </div>

            <div className="sd-subpanel">
              <h3 className="sd-subhead">Class &amp; Interface Roles</h3>
              <dl className="sd-class-list">
                {activeModule.keyClasses.map((cls) => (
                  <div key={cls.name} className="sd-class-row">
                    <dt>
                      <code>{cls.name}</code>
                    </dt>
                    <dd>{cls.responsibility}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="article-section">
            <h3 className="sd-subhead">Working TypeScript Implementation</h3>
            <CodeBlock
              title={activeModule.codeTitle}
              language={activeModule.codeLanguage}
              code={activeModule.code}
            />
          </div>

          <div className="sd-subpanel">
            <h3 className="sd-subhead">Concurrency &amp; Edge Cases</h3>
            <ul className="mistakes-list">
              {activeModule.concurrencyAndEdgeCases.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="sd-resource-links">
            {activeModule.resources.map((res) => (
              <a
                key={res.url}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="resource-pill"
              >
                {res.kind}: {res.label} &#8599;
              </a>
            ))}
          </div>
        </article>
      )}
    </div>
  );
}
