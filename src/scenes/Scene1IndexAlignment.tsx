import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { Backdrop } from "../components/Backdrop";
import { CodeWindow } from "../components/CodeWindow";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_ALIGN = cueFrame(WORDS, "自动对齐", 160);
const CUE_PLUS = cueFrame(WORDS, "直接相加", 240);
const CUE_NAN = cueFrame(WORDS, "NaN", 460);
const CUE_ADD = cueFrame(WORDS, "fill_value", 680);

const CODE_LINES = [
  "import pandas as pd",
  "",
  's1 = pd.Series([10, 20, 30], index=["a", "b", "c"])',
  's2 = pd.Series([5, 15, 25],  index=["b", "c", "d"])',
  "",
  "# ❌ 直接相加：按索引对齐，缺失处补 NaN",
  "s1 + s2",
  "# a: NaN | b: 25.0 | c: 45.0 | d: NaN",
  "",
  "# ✅ 安全写法：缺失处先按 0 补齐再运算",
  "s1.add(s2, fill_value=0)",
  "# a: 10.0 | b: 25.0 | c: 45.0 | d: 25.0",
];

const S1_ROWS = [
  { idx: "a", val: "10" },
  { idx: "b", val: "20" },
  { idx: "c", val: "30" },
];

const S2_ROWS = [
  { idx: "b", val: "5" },
  { idx: "c", val: "15" },
  { idx: "d", val: "25" },
];

const RES_ROWS = [
  { idx: "a", raw: "NaN", safe: "10.0", missing: true },
  { idx: "b", raw: "25.0", safe: "25.0", missing: false },
  { idx: "c", raw: "45.0", safe: "45.0", missing: false },
  { idx: "d", raw: "NaN", safe: "25.0", missing: true },
];

export const Scene1IndexAlignment: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const headerY = interpolate(enter, [0, 1], [-18, 0]);

  const showNaN = frame >= CUE_NAN && frame < CUE_ADD;
  const showSafe = frame >= CUE_ADD;

  let visibleLines = 4;
  if (frame >= CUE_PLUS) visibleLines = 8;
  if (frame >= CUE_ADD) visibleLines = 12;

  let activeLines: number[] = [];
  if (frame >= CUE_ALIGN && frame < CUE_PLUS) activeLines = [3, 4];
  else if (frame >= CUE_PLUS && frame < CUE_NAN) activeLines = [6, 7];
  else if (frame >= CUE_NAN && frame < CUE_ADD) activeLines = [7, 8];
  else if (frame >= CUE_ADD) activeLines = [10, 11, 12];

  const accent = showSafe ? COLORS.emerald : showNaN ? COLORS.crimson : COLORS.cyan;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Backdrop accent={accent} />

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
            索引自动对齐：<span style={{ color: COLORS.crimson }}>直接相加出 NaN</span> vs{" "}
            <span style={{ color: COLORS.emerald }}>add(fill_value=0)</span>
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 600, color: COLORS.muted, marginTop: 6 }}>
            Pandas 不按行号硬加，而是先按行/列标签对齐，缺啥补 NaN
          </div>
        </div>
        <div
          style={{
            fontFamily: MONO_FAMILY,
            fontSize: 20,
            fontWeight: 800,
            color: accent,
            padding: "8px 18px",
            borderRadius: 12,
            background: `${accent}1f`,
            border: `1.5px solid ${accent}66`,
            whiteSpace: "nowrap",
          }}
        >
          01 / INDEX ALIGNMENT
        </div>
      </div>

      {/* Main Split Content (bottom >= 185px for caption safety) */}
      <div
        style={{
          position: "absolute",
          top: 222,
          left: 72,
          right: 72,
          bottom: 185,
          display: "flex",
          gap: 36,
          alignItems: "stretch",
        }}
      >
        {/* Left Visual: s1 + s2 -> Aligned Result */}
        <div
          style={{
            flex: 1.02,
            borderRadius: 22,
            background: COLORS.card,
            border: `1.5px solid ${COLORS.cardBorder}`,
            padding: "24px 26px",
            display: "flex",
            flexDirection: "column",
            gap: 20,
            boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: MONO_FAMILY, fontSize: 21, fontWeight: 900, color: accent }}>
              {showSafe
                ? "▶ s1.add(s2, fill_value=0)  — 零空值"
                : showNaN
                ? "▶ s1 + s2  — 索引对不上自动补 NaN"
                : "▶ 按索引标签自动对齐（非按行号！）"}
            </span>
          </div>

          {/* 3-Column Alignment Flow */}
          <div style={{ display: "flex", alignItems: "center", gap: 16, flex: 1 }}>
            {/* s1 */}
            <div style={{ flex: 0.85, display: "flex", flexDirection: "column", gap: 10 }}>
              <div
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 19,
                  fontWeight: 900,
                  color: COLORS.cyan,
                  textAlign: "center",
                  padding: "8px 0",
                  borderRadius: 10,
                  background: "rgba(56,189,248,0.12)",
                  border: "1px solid rgba(56,189,248,0.35)",
                }}
              >
                s1
              </div>
              {S1_ROWS.map((r) => (
                <div
                  key={r.idx}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "13px 16px",
                    borderRadius: 12,
                    background: "rgba(30,41,59,0.7)",
                    border: "1.5px solid rgba(148,163,184,0.22)",
                    fontFamily: MONO_FAMILY,
                    fontSize: 21,
                    fontWeight: 800,
                  }}
                >
                  <span style={{ color: COLORS.amber }}>"{r.idx}"</span>
                  <span style={{ color: COLORS.text }}>{r.val}</span>
                </div>
              ))}
            </div>

            <div style={{ fontFamily: MONO_FAMILY, fontSize: 32, fontWeight: 900, color: COLORS.amber }}>
              +
            </div>

            {/* s2 */}
            <div style={{ flex: 0.85, display: "flex", flexDirection: "column", gap: 10 }}>
              <div
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 19,
                  fontWeight: 900,
                  color: COLORS.violet,
                  textAlign: "center",
                  padding: "8px 0",
                  borderRadius: 10,
                  background: "rgba(129,140,248,0.12)",
                  border: "1px solid rgba(129,140,248,0.35)",
                }}
              >
                s2
              </div>
              {S2_ROWS.map((r) => (
                <div
                  key={r.idx}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "13px 16px",
                    borderRadius: 12,
                    background: "rgba(30,41,59,0.7)",
                    border: "1.5px solid rgba(148,163,184,0.22)",
                    fontFamily: MONO_FAMILY,
                    fontSize: 21,
                    fontWeight: 800,
                  }}
                >
                  <span style={{ color: COLORS.amber }}>"{r.idx}"</span>
                  <span style={{ color: COLORS.text }}>{r.val}</span>
                </div>
              ))}
            </div>

            <div style={{ fontFamily: MONO_FAMILY, fontSize: 32, fontWeight: 900, color: accent }}>
              →
            </div>

            {/* Result */}
            <div style={{ flex: 1.15, display: "flex", flexDirection: "column", gap: 10 }}>
              <div
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 18,
                  fontWeight: 900,
                  color: accent,
                  textAlign: "center",
                  padding: "8px 0",
                  borderRadius: 10,
                  background: `${accent}1a`,
                  border: `1.5px solid ${accent}66`,
                }}
              >
                {showSafe ? "s1.add(s2, fill_value=0)" : "s1 + s2"}
              </div>
              {RES_ROWS.map((r) => {
                const isMiss = r.missing;
                const val = showSafe ? r.safe : r.raw;
                const bg = isMiss
                  ? showSafe
                    ? "rgba(52,211,153,0.18)"
                    : "rgba(244,63,94,0.18)"
                  : "rgba(30,41,59,0.75)";
                const border = isMiss
                  ? showSafe
                    ? COLORS.emerald
                    : COLORS.crimson
                  : "rgba(148,163,184,0.24)";
                const valColor = isMiss
                  ? showSafe
                    ? COLORS.emerald
                    : COLORS.crimson
                  : COLORS.text;
                return (
                  <div
                    key={r.idx}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "11px 16px",
                      borderRadius: 12,
                      background: bg,
                      border: `1.5px solid ${border}`,
                      fontFamily: MONO_FAMILY,
                      fontSize: 21,
                      fontWeight: 900,
                    }}
                  >
                    <span style={{ color: COLORS.amber }}>"{r.idx}"</span>
                    <span style={{ color: valColor }}>{val}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Rule Pill */}
          <div
            style={{
              padding: "14px 20px",
              borderRadius: 14,
              background: showSafe ? "rgba(52,211,153,0.12)" : "rgba(244,63,94,0.12)",
              border: `1.5px solid ${showSafe ? COLORS.emerald : COLORS.crimson}55`,
              fontFamily: FONT_FAMILY,
              fontSize: 20,
              fontWeight: 800,
              color: showSafe ? COLORS.emerald : COLORS.crimson,
              textAlign: "center",
            }}
          >
            {showSafe
              ? "✅ fill_value=0 先把单边缺失补 0 再相加，彻底告别 NaN 传染！"
              : "⚠️ 只要一边缺索引（a 或 d），直接相加结果直接变 NaN！"}
          </div>
        </div>

        {/* Right CodeWindow */}
        <div style={{ flex: 0.98, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <CodeWindow
            title="01_index_alignment.py"
            badge={showSafe ? "fill_value=0" : "Index Alignment"}
            badgeColor={accent}
            lines={CODE_LINES}
            visibleLines={visibleLines}
            activeLines={activeLines}
            accentColor={accent}
            fontSize={20}
            lineHeight={1.58}
            output={
              showSafe
                ? ["a: 10.0  b: 25.0  c: 45.0  d: 25.0", "OK! 零 NaN，安全运算完成"]
                : frame >= CUE_NAN
                ? ["a: NaN   b: 25.0  c: 45.0  d: NaN", "⚠️ a 和 d 缺失导致空值传染"]
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
};
