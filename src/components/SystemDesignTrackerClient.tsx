"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { SYSTEM_DESIGN_30_DAYS } from "@/data/systemDesign";
import { useStudyTutor } from "./StudyTutorProvider";

interface TrackerStorageState {
  completedDays: number[];
  notes: Record<string, string>;
  activeDates: string[];
}

const STORAGE_KEY = "codedata-ai:sd-tracker-v1";

function toLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function calculateStreak(activeDates: string[]): number {
  if (activeDates.length === 0) return 0;
  const dateSet = new Set(activeDates);
  let streak = 0;
  const cursor = new Date();

  // Count streak ending today, or ending yesterday if today isn't checked yet
  if (!dateSet.has(toLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dateSet.has(toLocalDateKey(cursor))) {
      return 0;
    }
  }

  while (dateSet.has(toLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function SystemDesignTrackerClient() {
  const { askTutor } = useStudyTutor();
  const [completedDays, setCompletedDays] = useState<number[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [activeDates, setActiveDates] = useState<string[]>([]);
  const [weekFilter, setWeekFilter] = useState<"all" | "remaining" | 1 | 2 | 3 | 4>("all");
  const [openNoteDay, setOpenNoteDay] = useState<number | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<TrackerStorageState>;
      if (Array.isArray(parsed.completedDays)) setCompletedDays(parsed.completedDays);
      if (parsed.notes && typeof parsed.notes === "object") setNotes(parsed.notes);
      if (Array.isArray(parsed.activeDates)) setActiveDates(parsed.activeDates);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persist = (next: TrackerStorageState) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const completedSet = useMemo(() => new Set(completedDays), [completedDays]);
  const pct = Math.round((completedDays.length / SYSTEM_DESIGN_30_DAYS.length) * 100);
  const streak = useMemo(() => calculateStreak(activeDates), [activeDates]);

  const nextLesson = useMemo(
    () =>
      SYSTEM_DESIGN_30_DAYS.find((item) => !completedSet.has(item.day)) ??
      SYSTEM_DESIGN_30_DAYS[SYSTEM_DESIGN_30_DAYS.length - 1],
    [completedSet]
  );

  const toggleDay = (dayNumber: number) => {
    const todayKey = toLocalDateKey();
    const isMarkingDone = !completedSet.has(dayNumber);
    const nextCompleted = isMarkingDone
      ? [...completedDays, dayNumber].sort((a, b) => a - b)
      : completedDays.filter((d) => d !== dayNumber);

    const nextDates = isMarkingDone
      ? Array.from(new Set([...activeDates, todayKey]))
      : activeDates;

    setCompletedDays(nextCompleted);
    setActiveDates(nextDates);
    persist({ completedDays: nextCompleted, notes, activeDates: nextDates });
  };

  const updateNote = (dayNumber: number, value: string) => {
    const nextNotes = { ...notes, [String(dayNumber)]: value };
    setNotes(nextNotes);
    persist({ completedDays, notes: nextNotes, activeDates });
  };

  const resetProgress = () => {
    setCompletedDays([]);
    setNotes({});
    setActiveDates([]);
    setOpenNoteDay(null);
    persist({ completedDays: [], notes: {}, activeDates: [] });
  };

  const filteredDays = useMemo(() => {
    return SYSTEM_DESIGN_30_DAYS.filter((item) => {
      if (weekFilter === "remaining") return !completedSet.has(item.day);
      if (weekFilter === "all") return true;
      return item.week === weekFilter;
    });
  }, [weekFilter, completedSet]);

  return (
    <div className="sd-stack-section">
      <div className="sd-tracker-hero">
        <div className="progress-card" aria-label="30-day system design progress">
          <div className="progress-top">
            <span className="progress-label">30-Day Habit Tracker</span>
            <span className="sd-streak-pill" title="Consecutive calendar days completed">
              {streak} day streak
            </span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
          >
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <div className="progress-bottom">
            <span className="progress-count">
              {completedDays.length} of 30 days completed ({pct}%)
            </span>
            <button type="button" className="btn-inline" onClick={resetProgress}>
              Reset tracker
            </button>
          </div>
        </div>

        <div className="sd-next-card">
          <div className="sd-next-top">
            <span className="track-badge badge-indigo">
              {completedDays.length === 30 ? "All 30 Days Done!" : `Today's Focus · Day ${nextLesson.day}`}
            </span>
            <span className="sd-time-pill">~{nextLesson.estimatedMinutes} min</span>
          </div>
          <h2 className="sd-next-title">{nextLesson.title}</h2>
          <p className="sd-next-desc">{nextLesson.dailyTask}</p>
          <div className="sd-next-actions">
            <Link href={nextLesson.targetHref} className="btn-primary">
              Open Lesson &amp; Code &rarr;
            </Link>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => askTutor(nextLesson.tutorPrompt)}
            >
              Practice with Study Tutor
            </button>
          </div>
        </div>
      </div>

      <div className="sd-filter-bar" role="tablist" aria-label="Filter study days">
        {(
          [
            { id: "all", label: "All 30 Days" },
            { id: "remaining", label: `Remaining (${30 - completedDays.length})` },
            { id: 1, label: "Wk 1 · Phase 1 Foundations" },
            { id: 2, label: "Wk 2 · Python LLD & Scaling" },
            { id: 3, label: "Wk 3 · Distributed & Reliability" },
            { id: 4, label: "Wk 4 · Cases & Capstone" }
          ] as const
        ).map((tab) => (
          <button
            key={String(tab.id)}
            type="button"
            role="tab"
            aria-selected={weekFilter === tab.id}
            className={`filter-pill ${weekFilter === tab.id ? "is-active" : ""}`}
            onClick={() => setWeekFilter(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="sd-days-list">
        {filteredDays.map((item) => {
          const isDone = completedSet.has(item.day);
          const noteVal = notes[String(item.day)] ?? "";
          const showNotes = openNoteDay === item.day || noteVal.trim().length > 0;

          return (
            <article key={item.day} className={`sd-day-card ${isDone ? "is-done" : ""}`}>
              <div className="sd-day-main">
                <label className="sd-day-check-wrap">
                  <input
                    type="checkbox"
                    className="roadmap-checkbox"
                    checked={isDone}
                    onChange={() => toggleDay(item.day)}
                    aria-label={`Mark Day ${item.day} (${item.title}) complete`}
                  />
                </label>

                <div className="sd-day-body">
                  <div className="sd-day-meta">
                    <span className="sd-day-num">Day {String(item.day).padStart(2, "0")}</span>
                    <span className="sd-phase-tag">{item.phaseLabel}</span>
                    <span className="sd-time-pill">{item.estimatedMinutes} min</span>
                  </div>

                  <h3 className="sd-day-title">{item.title}</h3>
                  <p className="sd-day-obj">{item.objective}</p>
                  <p className="sd-day-task">
                    <strong>Hands-on task:</strong> {item.dailyTask}
                  </p>

                  <div className="sd-day-actions">
                    <Link href={item.targetHref} className="subpage-chip">
                      Read Concept &amp; Code &rarr;
                    </Link>
                    <a
                      href={item.resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="subpage-chip"
                    >
                      {item.resource.kind}: {item.resource.label} &#8599;
                    </a>
                    <button
                      type="button"
                      className="btn-secondary btn-xs"
                      onClick={() => askTutor(item.tutorPrompt)}
                    >
                      Quiz me
                    </button>
                    <button
                      type="button"
                      className="btn-inline"
                      onClick={() => setOpenNoteDay(openNoteDay === item.day ? null : item.day)}
                    >
                      {showNotes ? "Hide notes" : "Add takeaway note"}
                    </button>
                  </div>

                  {showNotes && (
                    <div className="sd-notes-wrap">
                      <label htmlFor={`note-day-${item.day}`} className="sd-notes-label">
                        Your takeaway / snippet notes (auto-saved):
                      </label>
                      <textarea
                        id={`note-day-${item.day}`}
                        className="sd-notes-input"
                        rows={2}
                        placeholder="Write 1–2 sentences on what clicked today or SQL/TS syntax to remember..."
                        value={noteVal}
                        onChange={(e) => updateNote(item.day, e.target.value)}
                      />
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
