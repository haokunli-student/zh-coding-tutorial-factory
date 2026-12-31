import { WordTiming } from "../captionsData";

const normalizeStrict = (s: string) => s.replace(/\s+/g, "").toLowerCase();
const normalizeLoose = (s: string) =>
  s.replace(/[\s._'"()（）,，:：=+\-/*]+/g, "").toLowerCase();

/**
 * Find the startFrame of the Nth (1-indexed) occurrence of `needle` inside
 * a scene's WordBoundary timing list.
 *
 * Uses a 1..6 token sliding window with both strict (plain / dot-joined) and
 * loose (punctuation/underscore-stripped) matching so phrases like
 * "fill_value", "pd.merge", "many_to_one", and "SettingWithCopyWarning"
 * resolve reliably even when edge-tts splits them across multiple tokens.
 */
export function cueFrame(
  words: WordTiming[],
  needle: string,
  fallback = 0,
  occurrence = 1
): number {
  const targetStrict = normalizeStrict(needle);
  const targetLoose = normalizeLoose(needle);
  if (!targetStrict || !words || words.length === 0) return fallback;

  // Pass 1: strict plain or dot-joined window (1..6 tokens)
  let hits = 0;
  for (let i = 0; i < words.length; i++) {
    for (let win = 1; win <= 6 && i + win <= words.length; win++) {
      const slice = words.slice(i, i + win);
      const joinedPlain = normalizeStrict(slice.map((w) => w.text).join(""));
      const joinedDot = normalizeStrict(slice.map((w) => w.text).join("."));
      if (joinedPlain.includes(targetStrict) || joinedDot.includes(targetStrict)) {
        hits += 1;
        if (hits === occurrence) {
          return words[i].startFrame;
        }
        break;
      }
    }
  }

  // Pass 2: loose fallback ignoring underscores / dots / punctuation
  if (targetLoose) {
    hits = 0;
    for (let i = 0; i < words.length; i++) {
      for (let win = 1; win <= 6 && i + win <= words.length; win++) {
        const slice = words.slice(i, i + win);
        const joinedLoose = normalizeLoose(slice.map((w) => w.text).join(""));
        if (joinedLoose.includes(targetLoose)) {
          hits += 1;
          if (hits === occurrence) {
            return words[i].startFrame;
          }
          break;
        }
      }
    }
  }

  return fallback;
}
