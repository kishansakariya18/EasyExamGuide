"use client";
import { useState } from "react";

export type Question = { id: string; prompt: string; options: string[]; answerIndex: number; explanation: string };

const LETTERS = ["A", "B", "C", "D", "E"];

/** One question, answered by filling a bubble as on a real answer sheet. */
export function Practice({ question, number }: { question: Question; number?: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  const correct = picked === question.answerIndex;

  return (
    <div>
      <p className="text-xl font-semibold">{number && `${number}. `}{question.prompt}</p>
      <ul className="mt-3 border-t border-omr/35">
        {question.options.map((option, i) => {
          const isAnswer = done && i === question.answerIndex;
          const isWrong = picked === i && !correct;
          const bubble = isAnswer
            ? "border-correct bg-correct text-white"
            : isWrong
              ? "border-ink bg-ink text-white"
              : "border-omr text-omr group-enabled:group-hover:bg-omr-soft";
          return (
            <li key={option} className="border-b border-omr/35">
              <button
                type="button"
                disabled={done}
                onClick={() => setPicked(i)}
                className="group flex min-h-13 w-full items-center gap-4 py-2 text-left text-lg enabled:cursor-pointer"
              >
                <span className={`grid size-9 shrink-0 place-items-center rounded-full border-2 text-base font-semibold transition-colors ${bubble}`}>
                  {LETTERS[i]}
                </span>
                <span>{option}</span>
                {isAnswer && <span className="ml-auto text-base font-semibold text-correct">Correct answer</span>}
                {isWrong && <span className="ml-auto text-base text-muted">Your answer</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div aria-live="polite">
        {done && (
          <div className="mt-4">
            <p><strong>{correct ? "Right." : "Not this time."}</strong> {question.explanation}</p>
            <button type="button" onClick={() => setPicked(null)} className="mt-1 min-h-11 cursor-pointer font-semibold text-pen underline underline-offset-4">
              Try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
