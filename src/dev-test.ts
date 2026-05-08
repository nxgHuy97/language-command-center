import { analyzeMockTest } from "@/lib/mock-scoring";
import { japaneseN4Items } from "@/data/japanese-n4";

const results = [
  {
    itemId: "mock-vocab-001",
    answer: "準備",
    selectedAnswer: "準備",
    isCorrect: true,
  },
  {
    itemId: "mock-kanji-001",
    answer: "とっきゅう",
    selectedAnswer: "とっきゅう",
    isCorrect: true,
  },
  {
    itemId: "mock-grammar-001",
    answer: "降るよう",
    selectedAnswer: "降るよう",
    isCorrect: false,
  },
  {
    itemId: "mock-reading-001",
    answer: "七時",
    selectedAnswer: "七時",
    isCorrect: false,
  },
  {
    itemId: "mock-listening-001",
    answer: "三時十分",
    selectedAnswer: "三時十分",
    isCorrect: true,
  },
];

console.log("MOCK SCORING TEST:", analyzeMockTest(results, japaneseN4Items));