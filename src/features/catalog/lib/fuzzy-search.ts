/**
 * Normalizes Arabic & English text so common spelling variations and typos
 * still match products (e.g. "عبايه" -> "عباية", "abya" -> "abaya").
 */
export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    // Strip Arabic diacritics (tashkeel) and tatweel
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    // Normalize Arabic letter variants
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ");
}

/**
 * Standard Levenshtein edit distance between two short tokens.
 */
export function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);

  for (let i = 1; i <= m; i++) {
    let prev = dp[0]!;
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j]!;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + cost);
      prev = temp;
    }
  }

  return dp[n]!;
}

/**
 * Returns true if the query matches any searchable field either directly or
 * within a small typo tolerance (edit distance <= 1 for short words, <= 2 for longer words).
 */
export function fuzzyMatchesFields(
  query: string,
  fields: string[],
): boolean {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) return true;

  const normalizedFields = fields.map(normalizeSearchText);

  // 1. Fast exact/substring match after Arabic & case normalization
  if (normalizedFields.some((field) => field.includes(normQuery))) {
    return true;
  }

  // 2. Token-level fuzzy match for typos (e.g. "abya", "kandora", "sheila")
  const queryTokens = normQuery.split(" ").filter((t) => t.length >= 2);
  if (queryTokens.length === 0) return false;

  const candidateWords = normalizedFields
    .flatMap((f) => f.split(/[\s\-_/,]+/))
    .filter((w) => w.length >= 2);

  return queryTokens.every((qToken) => {
    const maxDist = qToken.length <= 4 ? 1 : 2;
    return candidateWords.some((word) => {
      if (word.includes(qToken) || qToken.includes(word)) return true;
      if (Math.abs(word.length - qToken.length) > maxDist) return false;
      return editDistance(qToken, word) <= maxDist;
    });
  });
}
