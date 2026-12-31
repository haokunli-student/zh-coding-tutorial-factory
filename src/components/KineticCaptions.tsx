import React, { useMemo } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { WordTiming } from "../captionsData";
import { classifyToken, COLORS, FONT_FAMILY, highlightColor } from "../theme";

interface CaptionLine {
  tokens: WordTiming[];
  startFrame: number;
  endFrame: number;
}

const isPureAscii = (s: string) => /^[A-Za-z0-9._()=,\-+/*:]+$/.test(s.trim());

function displayCharLen(s: string): number {
  let len = 0;
  for (const ch of s) {
    len += /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch) ? 1.0 : 0.55;
  }
  return len;
}

function mergeIdentifierTokens(words: WordTiming[]): WordTiming[] {
  // Pass 1: merge snake_case chains (e.g. read_csv, drop_duplicates, parse_dates, many_to_one)
  const pass1: WordTiming[] = [];
  for (let i = 0; i < words.length; i++) {
    let acc = { ...words[i] };
    while (i + 2 < words.length && words[i + 1].text === "_") {
      const next2 = words[i + 2];
      acc = {
        text: `${acc.text}_${next2.text}`,
        startSec: acc.startSec,
        endSec: next2.endSec,
        startFrame: acc.startFrame,
        endFrame: next2.endFrame,
      };
      i += 2;
    }
    pass1.push(acc);
  }

  // Pass 2: merge df/pd/s1 + method/attr
  const out: WordTiming[] = [];
  for (let i = 0; i < pass1.length; i++) {
    const cur = pass1[i];
    const next = pass1[i + 1];
    if (
      cur.text === "pd" &&
      next &&
      [
        "merge",
        "concat",
        "melt",
        "pivot_table",
        "DataFrame",
        "Series",
        "cut",
        "qcut",
        "to_datetime",
        "read_csv",
      ].includes(next.text)
    ) {
      out.push({
        text: `pd.${next.text}`,
        startSec: cur.startSec,
        endSec: next.endSec,
        startFrame: cur.startFrame,
        endFrame: next.endFrame,
      });
      i += 1;
      continue;
    }
    if (
      (cur.text === "df" || cur.text === "s1") &&
      next &&
      [
        "index",
        "columns",
        "dtypes",
        "shape",
        "loc",
        "iloc",
        "sort_values",
        "sort_index",
        "add",
        "pivot",
        "pivot_table",
        "set_index",
        "reset_index",
        "groupby",
        "rolling",
        "expanding",
        "ewm",
        "resample",
        "assign",
        "pipe",
        "dropna",
        "drop_duplicates",
      ].includes(next.text)
    ) {
      out.push({
        text: `${cur.text}.${next.text}`,
        startSec: cur.startSec,
        endSec: next.endSec,
        startFrame: cur.startFrame,
        endFrame: next.endFrame,
      });
      i += 1;
      continue;
    }
    out.push(cur);
  }
  return out;
}

function groupWordsIntoLines(words: WordTiming[]): CaptionLine[] {
  const merged = mergeIdentifierTokens(words);
  const lines: CaptionLine[] = [];
  let buf: WordTiming[] = [];
  let bufLen = 0;

  const flush = () => {
    if (buf.length === 0) return;
    lines.push({
      tokens: buf,
      startFrame: buf[0].startFrame,
      endFrame: buf[buf.length - 1].endFrame,
    });
    buf = [];
    bufLen = 0;
  };

  for (let i = 0; i < merged.length; i++) {
    const w = merged[i];
    const wLen = displayCharLen(w.text);
    const prev = buf[buf.length - 1];
    const gap = prev ? w.startFrame - prev.endFrame : 0;

    if (buf.length > 0 && (gap > 10 || bufLen + wLen > 14.5)) {
      flush();
    }
    buf.push(w);
    bufLen += wLen;
  }
  flush();
  return lines;
}

export const KineticCaptions: React.FC<{ words: WordTiming[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lines = useMemo(() => groupWordsIntoLines(words), [words]);

  const activeLine = useMemo(() => {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const nextStart = i < lines.length - 1 ? lines[i + 1].startFrame : line.endFrame + 24;
      if (frame >= line.startFrame - 2 && frame < Math.max(line.endFrame + 8, nextStart)) {
        return line;
      }
    }
    return null;
  }, [lines, frame]);

  if (!activeLine) return null;

  const lineEnter = spring({
    frame: frame - activeLine.startFrame + 2,
    fps,
    config: { damping: 16, stiffness: 260, mass: 0.7 },
  });
  const lineY = interpolate(lineEnter, [0, 1], [16, 0]);
  const lineOpacity = interpolate(lineEnter, [0, 1], [0, 1]);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 46,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 100,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "nowrap",
          alignItems: "baseline",
          justifyContent: "center",
          columnGap: 0,
          padding: "16px 34px 18px 34px",
          borderRadius: 24,
          background: "rgba(5, 9, 18, 0.86)",
          border: "1.5px solid rgba(148, 163, 184, 0.28)",
          boxShadow: "0 14px 44px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04) inset",
          transform: `translateY(${lineY}px)`,
          opacity: lineOpacity,
          maxWidth: 1720,
        }}
      >
        {activeLine.tokens.map((tok, idx) => {
          const isActive = frame >= tok.startFrame && frame < tok.endFrame + 2;
          const isPast = frame >= tok.endFrame + 2;
          const kind = classifyToken(tok.text);
          const kwColor = highlightColor(kind);

          const pop = spring({
            frame: Math.max(0, frame - tok.startFrame),
            fps,
            config: { damping: 11, stiffness: 320, mass: 0.5 },
          });

          const liftY = isActive ? interpolate(pop, [0, 0.5, 1], [0, -10, -6]) : 0;

          const ascii = isPureAscii(tok.text);
          const color = isActive
            ? kind === "none"
              ? COLORS.amber
              : kwColor
            : isPast && kind !== "none"
            ? kwColor
            : COLORS.text;

          const textShadow =
            isActive && kind !== "none"
              ? `0 0 22px ${kwColor}99, 0 4px 12px rgba(0,0,0,0.8)`
              : isActive
              ? "0 0 18px rgba(251, 191, 36, 0.65), 0 4px 12px rgba(0,0,0,0.8)"
              : "0 3px 10px rgba(0,0,0,0.85)";

          return (
            <span
              key={`${tok.startFrame}-${idx}`}
              style={{
                display: "inline-block",
                fontFamily: FONT_FAMILY,
                fontWeight: 900,
                fontSize: isActive ? 66 : 56,
                lineHeight: 1.18,
                color,
                letterSpacing: ascii ? 0.5 : 1,
                marginLeft: ascii ? 10 : 2,
                marginRight: ascii ? 10 : 2,
                transform: `translateY(${liftY}px)`,
                transformOrigin: "center bottom",
                textShadow,
                whiteSpace: "nowrap",
              }}
            >
              {tok.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
