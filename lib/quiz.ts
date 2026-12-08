import data from "@/data/questions.json";
import type { QuizData, Track } from "./types";

export const quizData = data as QuizData;
export const MIXED_TRACK_SLUG = "mixed";

export function getMixedTrack(): Track {
  return {
    name: "Mixed Assessment",
    slug: MIXED_TRACK_SLUG,
    questions: quizData.tracks.flatMap((track) => track.questions),
  };
}

export function getTrack(slug: string) {
  if (slug === MIXED_TRACK_SLUG) return getMixedTrack();
  return quizData.tracks.find((t) => t.slug === slug);
}

export function getQuestionCategory(questionId: string) {
  return quizData.tracks.find((track) =>
    track.questions.some((question) => question.id === questionId)
  )?.name;
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
