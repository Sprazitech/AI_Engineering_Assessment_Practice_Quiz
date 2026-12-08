export type Option = { id: string; text: string };

export type Question = {
  id: string;
  prompt: string;
  options: Option[];
  correct: string;
  explanation: string;
};

export type Track = {
  name: string;
  slug: string;
  questions: Question[];
};

export type QuizData = {
  meta: {
    title: string;
    description: string;
    timePerQuestion: number;
    passingScore: number;
  };
  tracks: Track[];
};