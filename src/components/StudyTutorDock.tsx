"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { StudyTutorChat } from "./StudyTutorChat";
import { useStudyTutor } from "./StudyTutorProvider";

export function StudyTutorDock() {
  const pathname = usePathname();
  const { isOpen, openTutor, closeTutor } = useStudyTutor();

  // Hide dock when the user is already on the full-page /ai/tutor route
  const isDedicatedTutorPage = pathname === "/ai/tutor";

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

  if (isDedicatedTutorPage) return null;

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
        <aside
          className="tutor-dock"
          aria-label="Study Tutor side panel"
        >
          <div className="tutor-dock-header">
            <div>
              <span className="tutor-dock-kicker">Code · Data · AI</span>
              <h2 className="tutor-dock-title">Study Tutor</h2>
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
            <StudyTutorChat compact />
          </div>
        </aside>
      )}
    </>
  );
}
