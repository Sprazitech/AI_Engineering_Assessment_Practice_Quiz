import Link from "next/link";
import { quizData } from "@/lib/quiz";

export default function Home() {
  const totalQuestions = quizData.tracks.reduce(
    (sum, track) => sum + track.questions.length,
    0
  );

  return (
    <main className="max-w-4xl mx-auto px-6 py-16">
      <header className="mb-12">
        <p className="text-sm font-medium text-blue-600 mb-2">
          AI Engineering Preparation - Practice Lab
        </p>
        <h1 className="text-4xl font-bold mb-3">
          AI Engineering Assessment Quiz
        </h1>
        <p className="text-gray-600 max-w-2xl">
          Practice across RAG Pipeline, LLM APIs, AI Agent Tools, AI
          Fundamentals, and Python. Each mixed test draws a fresh set from the
          full question bank.
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <Stat label="Questions in the bank" value={String(totalQuestions)} />
        <Stat label="Technical areas" value={String(quizData.tracks.length)} />
        <Stat label="Questions per test" value="30" />
      </section>

      <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900">
        Each test includes 6 randomly selected questions from each of the 5
        areas, shuffled into a mixed order. You will have 30 minutes to finish.
      </div>

      <h2 className="text-xl font-semibold mb-4">The five areas</h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
        {quizData.tracks.map((track) => (
          <li
            key={track.slug}
            className="p-4 bg-white border border-gray-200 rounded-lg"
          >
            <p className="font-medium">{track.name}</p>
            <p className="text-sm text-gray-500">{track.questions.length} questions in the bank</p>
          </li>
        ))}
      </ul>

      <Link
        href="/quiz/mixed"
        className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
      >
        Start a mixed test
      </Link>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-5 bg-white border border-gray-200 rounded-lg">
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  );
}
