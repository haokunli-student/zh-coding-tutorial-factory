import { WordTiming } from "../captionsData";

const normalize = (s: string) => s.replace(/\s+/g, "").toLowerCase();

/**
 * Find the startFrame of the Nth (1-indexed) occurrence of `needle` inside
 * a scene's WordBoundary timing list.
 *
 * Uses a 1..4 token sliding window joined by both "" and "." so phrases like
 * "左闭右开", "df.dtypes", "sort_values", and "SettingWithCopyWarning" resolve
 * reliably even when edge-tts splits them across adjacent WordBoundary tokens.
 */
export function cueFrame(
  words: WordTiming[],
  needle: string,
  fallback = 0,
  occurrence = 1
): number {
  const target = normalize(needle);
  if (!target || !words || words.length === 0) return fallback;

  let hits = 0;
  for (let i = 0; i < words.length; i++) {
    let matched = false;
    for (let win = 1; win <= 4 && i + win <= words.length; win++) {
      const slice = words.slice(i, i + win);
      const joinedPlain = normalize(slice.map((w) => w.text).join(""));
      const joinedDot = normalize(slice.map((w) => w.text).join("."));
      if (joinedPlain.includes(target) || joinedDot.includes(target)) {
        hits += 1;
        matched = true;
        if (hits === occurrence) {
          return words[i].startFrame;
        }
        break;
      }
    }
    if (matched) {
      // Advance past exact start so subsequent windows don't double-count
      continue;
    }
  }
  return fallback;
}
