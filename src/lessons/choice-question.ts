/** One multiple choice question in a module assessment. Shared by every track. */
export type ChoiceQuestion = {
  id: string;
  /** Points for a correct answer. Defaults to 4. */
  points?: number;
  prompt: string;
  /** Code shown between the prompt and the options. */
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};
