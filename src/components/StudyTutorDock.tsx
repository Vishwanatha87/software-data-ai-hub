"use client";

import { useEffect } from "react";
import { StudyTutorChat } from "./StudyTutorChat";
import { useStudyTutor } from "./StudyTutorProvider";

export function StudyTutorDock() {
  const { isOpen, openTutor, closeTutor } = useStudyTutor();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeTutor();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeTutor]);

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          className="tutor-fab"
          onClick={openTutor}
          aria-label="Open Study Tutor side panel"
        >
          <span className="tutor-fab-dot" aria-hidden="true" />
          <span>Study Tutor</span>
        </button>
      )}

      {isOpen && (
        <aside className="tutor-dock" aria-label="Study Tutor side panel">
          <div className="tutor-dock-header">
            <div>
              <span className="tutor-dock-kicker">CDA Hub</span>
              <h2 className="tutor-dock-title">AI Study Tutor</h2>
            </div>
            <button
              type="button"
              className="btn-secondary btn-xs"
              onClick={closeTutor}
              aria-label="Hide Study Tutor"
              title="Collapse Study Tutor (Esc)"
            >
              Hide &times;
            </button>
          </div>

          <div className="tutor-dock-body">
            <StudyTutorChat />
          </div>
        </aside>
      )}
    </>
  );
}
