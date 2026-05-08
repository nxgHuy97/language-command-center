export type StudyItemType =
  | "vocabulary"
  | "kanji"
  | "grammar"
  | "particle"
  | "listening";

export type StudySection =
  | "vocabulary"
  | "kanji"
  | "grammar"
  | "particle"
  | "listening";

export type ExamSection =
  | "vocabulary"
  | "kanji"
  | "grammar"
  | "reading"
  | "listening";

export type ExamSkill =
  | "knowledge"
  | "speed"
  | "comprehension"
  | "recognition";

export type MistakeType =
  | "vocab_meaning_error"
  | "kanji_reading_error"
  | "grammar_confusion"
  | "particle_error"
  | "listening_error"
  | "slow_recall";

export type ReactionType =
  | "correct_fast"
  | "correct_normal"
  | "correct_slow"
  | "wrong_fast"
  | "wrong_normal"
  | "wrong_slow";

export type ErrorSeverity = "low" | "medium" | "high";

export type ReplayLevel = "original" | "similar" | "trap";

export type StudyItem = {
  id: string;
  type: StudyItemType;
  section: StudySection;
  level: "N5" | "N4" | "N3";
  title: string;
  prompt: string;
  jp: string;
  reading?: string;
  meaning: string;
  choices: string[];
  correctAnswer: string;
  explanation: string;
  mistakeType: MistakeType;
  tags: string[];

  // Mistake Replay fields
  replayGroupId?: string;
  replayLevel?: ReplayLevel;

  // Duel / confusion tracking fields
  duelGroupId?: string;
  confusionPair?: string;

  // Mini Mock Test fields
  examSection?: ExamSection;
  examSkill?: ExamSkill;
  mockWeight?: number;
};

export type StudyResult = {
  itemId: string;
  type: StudyItemType;
  mistakeType: MistakeType;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  responseTimeMs: number;
  reactionType: ReactionType;
  tags: string[];
};

export type ErrorMapItem = {
  mistakeType: MistakeType;
  label: string;
  count: number;
  percentage: number;
  severity: ErrorSeverity;
};

export type ConfusionSelectionPattern = {
  selectedAnswer: string;
  correctAnswer: string;
  count: number;
};

export type ConfusionItem = {
  pair: string;
  label: string;
  count: number;
  percentage: number;
  examples: string[];
  suggestion: string;
  rule: string;
  recommendedRepair: string[];
  selectionPatterns: ConfusionSelectionPattern[];
};

export type SessionStats = {
  total: number;
  correct: number;
  wrong: number;
  accuracy: number;
  averageResponseTimeMs: number;
  strongestArea: string;
  weakestArea: string;
  weakMistakes: string[];
  slowItems: StudyResult[];
  failedItems: StudyResult[];
};

export type TomorrowPlan = {
  summary: string;
  review: string[];
  repair: string[];
  newItems: string[];
  warning?: string;
};

export type LastSessionData = {
  lastSessionAt: string;
  results: StudyResult[];
  stats: SessionStats;
  tomorrowPlan: TomorrowPlan;
};