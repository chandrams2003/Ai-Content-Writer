import { checkGrammar } from "./grammarService.js";
import { detectAI } from "./aiDetectorService.js";

export const analyzeContent = async ({
  content,
  topic
}) => {
  const words = content
    .trim()
    .split(/\s+/)
    .filter(Boolean);

    const grammar = await checkGrammar(content);
    const aiDetection = await detectAI(content);
    const wordCount = words.length;

  // -------------------------
  // Readability
  // -------------------------

  const sentences = content
    .split(/[.!?]+/)
    .filter((sentence) => sentence.trim().length > 0);

  const sentenceCount = sentences.length || 1;

  const averageWordsPerSentence =
    wordCount / sentenceCount;

  let readability = 100;

  if (averageWordsPerSentence > 25) {
    readability -= 20;
  } else if (averageWordsPerSentence > 20) {
    readability -= 10;
  }

  if (averageWordsPerSentence < 8) {
    readability -= 5;
  }

  readability = Math.max(0, Math.min(100, readability));

  // -------------------------
  // Basic Grammar Signals
  // -------------------------

  let grammarScore = 100;

  const grammarIssues = [];

  // Multiple spaces
  if (/\s{2,}/.test(content)) {
    grammarScore -= 5;
    grammarIssues.push("Multiple spaces detected");
  }

  // Repeated words
  if (/\b(\w+)\s+\1\b/i.test(content)) {
    grammarScore -= 10;
    grammarIssues.push("Repeated words detected");
  }

  // Missing punctuation at the end
  if (content.trim() && !/[.!?]$/.test(content.trim())) {
    grammarScore -= 5;
    grammarIssues.push("Content may be missing final punctuation");
  }

  // Very long sentences
  const longSentences = sentences.filter((sentence) => {
    return sentence.trim().split(/\s+/).length > 35;
  });

  if (longSentences.length > 0) {
    grammarScore -= 10;
    grammarIssues.push(
      `${longSentences.length} very long sentence(s) detected`
    );
  }

  grammarScore = Math.max(
    0,
    Math.min(100, grammarScore)
  );

  // -------------------------
  // SEO Analysis
  // -------------------------

  const topicWords = topic
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter((word) => word.length > 3);

  const lowerContent = content.toLowerCase();

  const keywordMatches = topicWords.filter((word) =>
    lowerContent.includes(word)
  );

  const keywordScore =
    topicWords.length > 0
      ? Math.round(
          (keywordMatches.length / topicWords.length) * 100
        )
      : 0;

  // Heading check
  const headings = content.match(
    /^(#{1,6})\s+.+$/gm
  ) || [];

  let seoScore = 0;

  // Keyword usage
  seoScore += Math.min(keywordScore * 0.4, 40);

  // Headings
  if (headings.length >= 3) {
    seoScore += 25;
  } else if (headings.length >= 1) {
    seoScore += 15;
  }

  // Content length
  if (wordCount >= 800) {
    seoScore += 20;
  } else if (wordCount >= 500) {
    seoScore += 15;
  } else {
    seoScore += 5;
  }

  // Readability
  seoScore += readability * 0.15;

  seoScore = Math.round(
    Math.min(100, seoScore)
  );

  // -------------------------
  // Overall Score
  // -------------------------

  const overallScore = Math.round(
    grammarScore * 0.35 +
    readability * 0.25 +
    seoScore * 0.40
  );

  return {
  wordCount,

  grammar,

  readability: {
    score: readability,
    averageWordsPerSentence:
      Number(averageWordsPerSentence.toFixed(1))
  },

  seo: {
    score: seoScore,
    keywordScore,
    headings: headings.length
  },

  aiDetection,

  plagiarism: {
    status: "not_configured",
    score: null
  },

  overallScore
};
};