"use client";

import { useState } from "react";
import { useLearningProgress } from "@/components/LearningProgressProvider";
import type { QuizQuestion } from "@/types/learning";

interface KnowledgeCheckQuizProps {
  lessonId: string;
  questions: QuizQuestion[];
}

export function KnowledgeCheckQuiz({ lessonId, questions }: KnowledgeCheckQuizProps) {
  const { getRecord, recordQuizResult } = useLearningProgress();
  const record = getRecord(lessonId);

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) return null;

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const scorePct = Math.round((correctCount / questions.length) * 100);

  const handleSubmit = () => {
    setSubmitted(true);
    recordQuizResult(lessonId, scorePct);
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
            Verify your mental model ({questions.length}{" "}
            {questions.length === 1 ? "question" : "questions"}).
          </p>
        </div>
        {typeof record.quizBestScore === "number" && (
          <span className="sd-time-pill">Best score: {record.quizBestScore}%</span>
        )}
      </div>

      <div className="quiz-questions-list">
        {questions.map((q, qIdx) => {
          const picked = answers[q.id];
          return (
            <fieldset key={q.id} className="quiz-question-block">
              <legend className="quiz-q-title">
                {qIdx + 1}. {q.question}
              </legend>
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
                        name={q.id}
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
            </fieldset>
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
            Check Answers ({answeredCount}/{questions.length})
          </button>
        ) : (
          <div className="quiz-result-bar">
            <span className="quiz-score-badge">
              Score: {correctCount}/{questions.length} ({scorePct}%)
            </span>
            <button type="button" className="btn-secondary" onClick={handleReset}>
              Retry Quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
