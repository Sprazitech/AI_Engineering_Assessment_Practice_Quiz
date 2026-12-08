"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Track, Question } from "@/lib/types";
import {
  getQuestionCategory,
  MIXED_TRACK_SLUG,
  quizData,
  shuffle,
} from "@/lib/quiz";

const SESSION_SIZE = 30;
const SESSION_SECONDS = 30 * 60;

function createSessionQuestions(track: Track): Question[] {
  const pool =
    track.slug === MIXED_TRACK_SLUG
      ? shuffle(
          quizData.tracks.flatMap((sourceTrack) =>
            shuffle(sourceTrack.questions).slice(
              0,
              Math.floor(SESSION_SIZE / quizData.tracks.length)
            )
          )
        )
      : shuffle(track.questions).slice(
          0,
          Math.min(SESSION_SIZE, track.questions.length)
        );

  return pool.map((question) => ({
    ...question,
    options: shuffle(question.options),
  }));
}

export default function QuizClient({ track }: { track: Track }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(SESSION_SECONDS);
  const [finished, setFinished] = useState(false);

  const startNewTest = useCallback(() => {
    setQuestions(createSessionQuestions(track));
    setIdx(0);
    setAnswers({});
    setRevealed({});
    setSecondsLeft(SESSION_SECONDS);
    setFinished(false);
  }, [track]);

  useEffect(() => {
    const timer = window.setTimeout(startNewTest, 0);
    return () => window.clearTimeout(timer);
  }, [startNewTest]);

  useEffect(() => {
    if (finished || questions.length === 0) return;
    if (secondsLeft <= 0) {
      setFinished(true);
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, finished, questions.length]);

  const current = questions[idx];
  const total = questions.length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (count, question) =>
      answers[question.id] === question.correct ? count + 1 : count,
    0
  );

  const choose = useCallback(
    (question: Question, optionId: string) => {
      if (revealed[question.id] || finished) return;
      setAnswers((currentAnswers) => ({
        ...currentAnswers,
        [question.id]: optionId,
      }));
      setRevealed((currentRevealed) => ({
        ...currentRevealed,
        [question.id]: true,
      }));
    },
    [revealed, finished]
  );

  const next = () => {
    if (idx < total - 1) setIdx(idx + 1);
    else setFinished(true);
  };

  const prev = () => {
    if (idx > 0) setIdx(idx - 1);
  };

  if (questions.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-6 py-10">
        <p className="text-gray-600">Preparing your test...</p>
      </main>
    );
  }

  if (finished) {
    return (
      <Results
        trackName={track.name}
        questions={questions}
        answers={answers}
        correctCount={correctCount}
        total={total}
        timeUsed={SESSION_SECONDS - secondsLeft}
        onCreateAnotherTest={startNewTest}
      />
    );
  }

  const progressPct = Math.round((answeredCount / total) * 100);
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <main className="max-w-3xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-4">
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          Back to home
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-600">{track.name}</span>
          <span
            className={`font-mono px-3 py-1 rounded ${
              secondsLeft < 300
                ? "bg-red-100 text-red-700"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {mm}:{ss}
          </span>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>
            Question {idx + 1} of {total}
          </span>
          <span>
            {answeredCount}/{total} answered - {correctCount} correct
          </span>
        </div>
        <div className="w-full h-2 bg-gray-200 rounded overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <p className="text-xs font-medium uppercase tracking-wide text-blue-600 mb-2">
          {getQuestionCategory(current.id)}
        </p>
        <p className="text-lg font-medium mb-5">{current.prompt}</p>

        <div className="space-y-3">
          {current.options.map((option) => {
            const isRevealed = revealed[current.id];
            const isCorrect = option.id === current.correct;
            const isPicked = answers[current.id] === option.id;

            let className =
              "w-full text-left border p-4 rounded transition hover:bg-gray-50";
            if (isRevealed && isCorrect)
              className = "w-full text-left border p-4 rounded bg-green-50 border-green-500";
            else if (isRevealed && isPicked && !isCorrect)
              className = "w-full text-left border p-4 rounded bg-red-50 border-red-500";

            return (
              <button
                key={option.id}
                type="button"
                className={className}
                onClick={() => choose(current, option.id)}
                disabled={Boolean(isRevealed)}
              >
                <span className="font-semibold mr-2">{option.id})</span>
                {option.text}
                {isRevealed && isCorrect && (
                  <span className="ml-2 text-green-700 text-sm">Correct</span>
                )}
              </button>
            );
          })}
        </div>

        {revealed[current.id] && (
          <div className="mt-5 p-4 bg-blue-50 border border-blue-200 rounded">
            <p className="font-semibold text-blue-900 mb-1">
              Correct answer: {current.correct}
            </p>
            <p className="text-sm text-blue-900">{current.explanation}</p>
          </div>
        )}
      </div>

      <div className="mt-6 flex justify-between">
        <button
          onClick={prev}
          disabled={idx === 0}
          className="px-4 py-2 border rounded disabled:opacity-40"
        >
          Previous
        </button>
        <button
          onClick={next}
          className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800"
        >
          {idx === total - 1 ? "Finish" : "Next"}
        </button>
      </div>
    </main>
  );
}

function Results({
  trackName,
  questions,
  answers,
  correctCount,
  total,
  timeUsed,
  onCreateAnotherTest,
}: {
  trackName: string;
  questions: Question[];
  answers: Record<string, string>;
  correctCount: number;
  total: number;
  timeUsed: number;
  onCreateAnotherTest: () => void;
}) {
  const pct = Math.round((correctCount / total) * 100);
  const passed = pct >= 60;
  const mm = String(Math.floor(timeUsed / 60)).padStart(2, "0");
  const ss = String(timeUsed % 60).padStart(2, "0");

  return (
    <main className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold mb-2">{trackName} results</h1>
      <p className="text-gray-600 mb-8">
        {correctCount} / {total} correct ({pct}%) - Time used: {mm}:{ss}
      </p>

      <div
        className={`p-6 rounded-lg mb-8 ${
          passed
            ? "bg-green-50 border border-green-300"
            : "bg-red-50 border border-red-300"
        }`}
      >
        <p className="text-xl font-semibold">
          {passed
            ? "Passed practice benchmark (60%)"
            : "Below 60% benchmark"}
        </p>
        <p className="text-sm mt-1">
          {pct >= 80
            ? "Great work - you are above the 80% safety margin."
            : "Review the explanations below and try another test to improve your score."}
        </p>
      </div>

      <h2 className="text-lg font-semibold mb-3">Review</h2>
      <ol className="space-y-4">
        {questions.map((question, index) => {
          const picked = answers[question.id];
          const isCorrect = picked === question.correct;

          return (
            <li
              key={question.id}
              className={`p-4 rounded border ${
                isCorrect
                  ? "border-green-200 bg-green-50"
                  : "border-red-200 bg-red-50"
              }`}
            >
              <p className="text-xs font-medium uppercase tracking-wide text-blue-600 mb-1">
                {getQuestionCategory(question.id)}
              </p>
              <p className="font-medium mb-2">
                {index + 1}. {question.prompt}
              </p>
              <p className="text-sm mb-1">
                Your answer: {picked ?? "Not answered"} - Correct: {question.correct}
              </p>
              <p className="text-sm text-gray-700">{question.explanation}</p>
            </li>
          );
        })}
      </ol>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onCreateAnotherTest}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Create another test
        </button>
        <Link href="/" className="px-4 py-2 border rounded">
          Back to home
        </Link>
      </div>
    </main>
  );
}
