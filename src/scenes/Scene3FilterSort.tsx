import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { Backdrop } from "../components/Backdrop";
import { CodeWindow } from "../components/CodeWindow";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_AND_OR = cueFrame(WORDS, "and", 200);
const CUE_BITWISE = cueFrame(WORDS, "按位", 270);
const CUE_PAREN = cueFrame(WORDS, "小括号", 360);
const CUE_ISIN = cueFrame(WORDS, "isin", 484);
const CUE_SORT_VALUES = cueFrame(WORDS, "sort_values", 709);
const CUE_SORT_INDEX = cueFrame(WORDS, "sort_index", 945);

const CODE_LINES = [
  "# ❌ 千万别写 and / or（会报错）",
  "# ✅ 用 & / | / ~ 且每个条件套小括号",
  'mask = (df["score"] >= 80) & (df["sector"].isin(["AI", "Tech"]))',
  "sub = df[mask]",
  "",
  "# 按数值排行（降序）",
  'sub.sort_values("score", ascending=False)',
  "",
  "# 按行标签重新归位",
  "sub.sort_index()",
];

const DATA_ROWS = [
  { idx: "c", sector: "AI", score: 95, pass: true },
  { idx: "a", sector: "Bank", score: 88, pass: false },
  { idx: "d", sector: "Tech", score: 84, pass: true },
  { idx: "b", sector: "AI", score: 72, pass: false },
];

export const Scene3FilterSort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const headerY = interpolate(enter, [0, 1], [-18, 0]);

  const showFilter = frame >= CUE_BITWISE;
  const sortByScore = frame >= CUE_SORT_VALUES && frame < CUE_SORT_INDEX;
  const sortByIndex = frame >= CUE_SORT_INDEX;

  const displayRows = sortByIndex
    ? DATA_ROWS.filter((r) => r.pass).sort((a, b) => a.idx.localeCompare(b.idx))
    : sortByScore
    ? DATA_ROWS.filter((r) => r.pass).sort((a, b) => b.score - a.score)
    : DATA_ROWS;

  let visibleLines = 2;
  if (frame >= CUE_PAREN) visibleLines = 4;
  if (frame >= CUE_SORT_VALUES) visibleLines = 7;
  if (frame >= CUE_SORT_INDEX) visibleLines = 10;

  let activeLines: number[] = [];
  if (frame >= CUE_AND_OR && frame < CUE_BITWISE) activeLines = [1];
  else if (frame >= CUE_BITWISE && frame < CUE_ISIN) activeLines = [2, 3];
  else if (frame >= CUE_ISIN && frame < CUE_SORT_VALUES) activeLines = [3, 4];
  else if (frame >= CUE_SORT_VALUES && frame < CUE_SORT_INDEX) activeLines = [7];
  else if (frame >= CUE_SORT_INDEX) activeLines = [10];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Backdrop accent={COLORS.cyan} />

      {/* Title Header */}
      <div
        style={{
          position: "absolute",
          top: 92,
          left: 72,
          right: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transform: `translateY(${headerY}px)`,
          opacity: enter,
        }}
      >
        <div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 44, fontWeight: 900, color: COLORS.text }}>
            条件筛选（<span style={{ color: COLORS.emerald }}>&amp; | ~ / .isin</span>）与排序
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 600, color: COLORS.muted, marginTop: 6 }}>
            多条件务必套小括号 · 按值用 sort_values · 按标签归位用 sort_index
          </div>
        </div>
        <div
          style={{
            fontFamily: MONO_FAMILY,
            fontSize: 20,
            fontWeight: 800,
            color: COLORS.cyan,
            padding: "8px 18px",
            borderRadius: 12,
            background: "rgba(56,189,248,0.12)",
            border: "1.5px solid rgba(56,189,248,0.38)",
          }}
        >
          03 / FILTER & SORT
        </div>
      </div>

      {/* Main Split */}
      <div
        style={{
          position: "absolute",
          top: 224,
          left: 72,
          right: 72,
          bottom: 185,
          display: "flex",
          gap: 38,
          alignItems: "stretch",
        }}
      >
        {/* Left Visual: Mask & Sort Table */}
        <div
          style={{
            flex: 0.98,
            borderRadius: 22,
            background: COLORS.card,
            border: `1.5px solid ${COLORS.cardBorder}`,
            padding: "24px 26px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
          }}
        >
          {/* Operator Cheat Pills */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div
              style={{
                padding: "10px 14px",
                borderRadius: 12,
                background: "rgba(244,63,94,0.12)",
                border: "1.5px solid rgba(244,63,94,0.4)",
                fontFamily: FONT_FAMILY,
                fontSize: 19,
                fontWeight: 800,
                color: COLORS.crimson,
                textAlign: "center",
              }}
            >
              ❌ 禁用：and / or / not
            </div>
            <div
              style={{
                padding: "10px 14px",
                borderRadius: 12,
                background: "rgba(52,211,153,0.12)",
                border: "1.5px solid rgba(52,211,153,0.4)",
                fontFamily: FONT_FAMILY,
                fontSize: 19,
                fontWeight: 800,
                color: COLORS.emerald,
                textAlign: "center",
              }}
            >
              ✅ 必须：&amp; / | / ~ + ( )
            </div>
          </div>

          <div
            style={{
              fontFamily: MONO_FAMILY,
              fontSize: 18,
              fontWeight: 800,
              color: sortByIndex ? COLORS.amber : sortByScore ? COLORS.cyan : COLORS.emerald,
              marginTop: 2,
            }}
          >
            {sortByIndex
              ? "▶ sub.sort_index()  — 按行标签归位"
              : sortByScore
              ? '▶ sub.sort_values("score", ascending=False)  — 降序排行'
              : showFilter
              ? '▶ mask = (score >= 80) & sector.isin(["AI","Tech"])'
              : "原始表格 df（4 条记录）"}
          </div>

          {/* Header */}
          <div style={{ display: "grid", gridTemplateColumns: "74px 1fr 1fr 116px", gap: 8 }}>
            {["index", "sector", "score", "mask"].map((h, i) => (
              <div
                key={h}
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 17,
                  fontWeight: 800,
                  color: i === 0 ? COLORS.amber : i === 3 ? COLORS.emerald : COLORS.cyan,
                  textAlign: "center",
                  padding: "8px 0",
                  borderRadius: 10,
                  background: "rgba(15,23,42,0.85)",
                  border: "1px solid rgba(148,163,184,0.2)",
                }}
              >
                {h}
              </div>
            ))}
          </div>

          {/* Rows */}
          {displayRows.map((r) => {
            const dim = showFilter && !sortByScore && !sortByIndex && !r.pass;
            const hi = (showFilter && r.pass) || sortByScore || sortByIndex;
            return (
              <div
                key={r.idx}
                style={{
                  display: "grid",
                  gridTemplateColumns: "74px 1fr 1fr 116px",
                  gap: 8,
                  opacity: dim ? 0.35 : 1,
                }}
              >
                <div
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 21,
                    fontWeight: 900,
                    color: sortByIndex ? COLORS.amber : COLORS.text,
                    textAlign: "center",
                    padding: "14px 0",
                    borderRadius: 10,
                    background: hi ? "rgba(52,211,153,0.14)" : "rgba(30,41,59,0.65)",
                    border: `1.5px solid ${sortByIndex ? COLORS.amber : hi ? COLORS.emerald : "rgba(148,163,184,0.16)"}`,
                  }}
                >
                  "{r.idx}"
                </div>
                <div
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 21,
                    fontWeight: 700,
                    color: COLORS.text,
                    textAlign: "center",
                    padding: "14px 0",
                    borderRadius: 10,
                    background: hi ? "rgba(52,211,153,0.12)" : "rgba(30,41,59,0.65)",
                    border: `1.5px solid ${hi ? COLORS.emerald : "rgba(148,163,184,0.16)"}`,
                  }}
                >
                  {r.sector}
                </div>
                <div
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 22,
                    fontWeight: 800,
                    color: sortByScore ? COLORS.cyan : COLORS.text,
                    textAlign: "center",
                    padding: "14px 0",
                    borderRadius: 10,
                    background: hi ? "rgba(52,211,153,0.12)" : "rgba(30,41,59,0.65)",
                    border: `1.5px solid ${sortByScore ? COLORS.cyan : hi ? COLORS.emerald : "rgba(148,163,184,0.16)"}`,
                  }}
                >
                  {r.score}
                </div>
                <div
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 19,
                    fontWeight: 900,
                    color: r.pass ? COLORS.emerald : COLORS.crimson,
                    textAlign: "center",
                    padding: "14px 0",
                    borderRadius: 10,
                    background: r.pass ? "rgba(52,211,153,0.16)" : "rgba(244,63,94,0.12)",
                    border: `1.5px solid ${r.pass ? COLORS.emerald : COLORS.crimson}55`,
                  }}
                >
                  {r.pass ? "True" : "False"}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right CodeWindow */}
        <div style={{ flex: 1.05, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <CodeWindow
            title="03_filter_sort.py"
            badge=".isin() + sort"
            badgeColor={COLORS.cyan}
            lines={CODE_LINES}
            visibleLines={visibleLines}
            activeLines={activeLines}
            accentColor={COLORS.cyan}
            fontSize={20}
            lineHeight={1.62}
            output={
              sortByIndex
                ? ["index 'c'(95), 'd'(84)  # 标签有序"]
                : sortByScore
                ? ["c: AI 95  (榜一)", "d: Tech 84"]
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
};
