export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingTimeSeconds: number;
  speakingTimeSeconds: number;
  topKeywords: { word: string; count: number }[];
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'you', 'your', 'can', 'will', 'all',
  'في', 'من', 'على', 'إلى', 'عن', 'أن', 'إن', 'هذا', 'هذه', 'التي', 'الذي',
  'مع', 'كان', 'قد', 'أو', 'ثم', 'ما', 'لا', 'هو', 'هي', 'لم', 'لن',
  'les', 'des', 'une', 'pour', 'que', 'qui', 'dans', 'par', 'sur', 'avec', 'est',
  'los', 'las', 'una', 'para', 'que', 'con', 'por', 'del', 'como', 'más',
  'bir', 'için', 'ile', 'olan', 'olarak', 'gibi', 'daha', 'çok', 'ama',
  'yang', 'dan', 'untuk', 'dengan', 'dari', 'pada', 'ini', 'itu', 'adalah',
]);

export function analyzeText(input: string): TextStats {
  const characters = input.length;
  const charactersNoSpaces = input.replace(/\s/g, '').length;

  const trimmed = input.trim();
  if (!trimmed) {
    return {
      words: 0,
      characters: 0,
      charactersNoSpaces: 0,
      sentences: 0,
      paragraphs: 0,
      lines: 0,
      readingTimeSeconds: 0,
      speakingTimeSeconds: 0,
      topKeywords: [],
    };
  }

  const wordMatches =
    trimmed.match(/[\p{L}\p{N}\p{M}]+(?:['’-][\p{L}\p{N}\p{M}]+)*/gu) ?? [];
  const words = wordMatches.length;

  const sentenceParts = trimmed
    .split(/[.!?؟。]+(?:\s+|$)/u)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  const sentences = sentenceParts.length || (words > 0 ? 1 : 0);

  const paragraphs = trimmed
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0).length;

  const lines = input.split(/\r?\n/).filter((l) => l.trim().length > 0).length;

  const readingTimeSeconds = words > 0 ? Math.max(1, Math.round((words / 200) * 60)) : 0;
  const speakingTimeSeconds = words > 0 ? Math.max(1, Math.round((words / 130) * 60)) : 0;

  const freq = new Map<string, number>();
  for (const rawWord of wordMatches) {
    const clean = rawWord.replace(/[\u064B-\u065F\u0670]/g, '').toLowerCase();
    if (clean.length < 3 || STOP_WORDS.has(clean)) continue;
    freq.set(clean, (freq.get(clean) ?? 0) + 1);
  }

  const topKeywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([word, count]) => ({ word, count }));

  return {
    words,
    characters,
    charactersNoSpaces,
    sentences,
    paragraphs,
    lines,
    readingTimeSeconds,
    speakingTimeSeconds,
    topKeywords,
  };
}
