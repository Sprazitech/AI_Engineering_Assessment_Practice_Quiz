import { notFound } from "next/navigation";
import { getTrack, MIXED_TRACK_SLUG, quizData } from "@/lib/quiz";
import QuizClient from "./QuizClient";

export function generateStaticParams() {
  return [
    { track: MIXED_TRACK_SLUG },
    ...quizData.tracks.map((t) => ({ track: t.slug })),
  ];
}

export default async function QuizPage({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track } = await params;
  const data = getTrack(track);
  if (!data) notFound();
  return <QuizClient track={data} />;
}
