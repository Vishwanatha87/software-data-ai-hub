"use client";

import { useEffect, useState } from "react";
import type { QuizQuestion } from "@/types/curriculum";

interface KnowledgeCheckProps {
  lessonId: string;
  questions: QuizQuestion[];
  onPassed?: () => void;
}

export function KnowledgeCheck({
  lessonId,
  questions,
  onPassed
}: KnowledgeCheckProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
  }, [lessonId]);

  if (questions.length === 0) return null;

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const scorePct = Math.round((correctCount / questions.length) * 100);

  const handleSubmit = () => {
    setSubmitted(true);
    if (correctCount === questions.length && onPassed) {
      onPassed();
    }
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="quiz-card">
      <div className="quiz-head">
        <div>
          <span className="diagram-kind-pill">Knowledge Check</span>
          <p className="quiz-sub">
            Verify your understanding ({questions.length}{" "}
            {questions.length === 1 ? "question" : "questions"}).
          </p>
        </div>
      </div>

      <div className="quiz-questions-list">
        {questions.map((q, qIdx) => {
          const picked = answers[q.id];
          return (
            <div
              key={q.id}
              role="group"
              aria-labelledby={`${lessonId}-${q.id}-label`}
              className="quiz-question-block"
            >
              <div id={`${lessonId}-${q.id}-label`} className="quiz-q-title">
                {qIdx + 1}. {q.question}
              </div>
              <div className="quiz-options">
                {q.options.map((opt, optIdx) => {
                  const isPicked = picked === optIdx;
                  const isCorrectOpt = optIdx === q.correctIndex;
                  let stateClass = "";
                  if (submitted) {
                    if (isCorrectOpt) stateClass = "is-correct";
                    else if (isPicked && !isCorrectOpt) stateClass = "is-wrong";
                  } else if (isPicked) {
                    stateClass = "is-selected";
                  }

                  return (
                    <label key={optIdx} className={`quiz-option ${stateClass}`}>
                      <input
                        type="radio"
                        name={`${lessonId}-${q.id}`}
                        value={optIdx}
                        checked={isPicked}
                        disabled={submitted}
                        onChange={() =>
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>

              {submitted && (
                <p
                  className={`quiz-explanation ${
                    picked === q.correctIndex ? "is-pass" : "is-fail"
                  }`}
                >
                  <strong>
                    {picked === q.correctIndex ? "Correct:" : "Explanation:"}
                  </strong>{" "}
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="quiz-footer">
        {!submitted ? (
          <button
            type="button"
            className="btn-primary"
            disabled={answeredCount < questions.length}
            onClick={handleSubmit}
          >
            Check Answer ({answeredCount}/{questions.length})
          </button>
        ) : (
          <div className="quiz-result-bar">
            <span className="quiz-score-badge">
              Score: {correctCount}/{questions.length} ({scorePct}%)
            </span>
            <button type="button" className="btn-secondary" onClick={handleReset}>
              Retry
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
