import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { Backdrop } from "../components/Backdrop";
import { CodeWindow } from "../components/CodeWindow";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_LOC_DEF = cueFrame(WORDS, "记住", 228);
const CUE_LOC_SLICE = cueFrame(WORDS, "df.loc", 554);
const CUE_ILOC_SLICE = cueFrame(WORDS, "而", 699);
const CUE_ILOC_EXCL = cueFrame(WORDS, "不含", 927);

const CODE_LINES = [
  "# 1. .loc：按行标签、列标签取值（含右端点！）",
  'df.loc["a":"c", ["price", "vol"]]',
  "# -> 返回 3 行：'a', 'b', 'c'",
  "",
  "# 2. .iloc：按整数位置取值（左闭右开！）",
  "df.iloc[0:2, 0:2]",
  "# -> 只返回 2 行：第 0 行、第 1 行（不含第 2 行）",
];

const TABLE_ROWS = [
  { pos: 0, label: "a", price: "102.5", vol: "1200" },
  { pos: 1, label: "b", price: "98.0", vol: "850" },
  { pos: 2, label: "c", price: "115.2", vol: "2100" },
  { pos: 3, label: "d", price: "109.6", vol: "1500" },
];

export const Scene2LocVsIloc: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const headerY = interpolate(enter, [0, 1], [-18, 0]);

  const locMode = frame >= CUE_LOC_DEF && frame < CUE_ILOC_SLICE;
  const ilocMode = frame >= CUE_ILOC_SLICE;

  const visibleLines = frame >= CUE_ILOC_SLICE ? 7 : frame >= CUE_LOC_SLICE ? 3 : 2;
  const activeLines =
    frame >= CUE_ILOC_SLICE
      ? frame >= CUE_ILOC_EXCL
        ? [6, 7]
        : [5, 6]
      : frame >= CUE_LOC_SLICE
      ? [2, 3]
      : frame >= CUE_LOC_DEF
      ? [1, 2]
      : [];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Backdrop accent={ilocMode ? COLORS.crimson : COLORS.emerald} />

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
            生死差异：<span style={{ color: COLORS.emerald }}>.loc 包含右端点</span> vs{" "}
            <span style={{ color: COLORS.crimson }}>.iloc 左闭右开</span>
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 600, color: COLORS.muted, marginTop: 6 }}>
            .loc 认标签名，.iloc 认 0 开始的整数位置，切片边界完全不同
          </div>
        </div>
        <div
          style={{
            fontFamily: MONO_FAMILY,
            fontSize: 20,
            fontWeight: 800,
            color: ilocMode ? COLORS.crimson : COLORS.emerald,
            padding: "8px 18px",
            borderRadius: 12,
            background: ilocMode ? "rgba(244,63,94,0.14)" : "rgba(52,211,153,0.14)",
            border: `1.5px solid ${ilocMode ? COLORS.crimson : COLORS.emerald}66`,
          }}
        >
          02 / LOC vs ILOC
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
        {/* Left: 4-row Comparison Table */}
        <div
          style={{
            flex: 1.05,
            borderRadius: 22,
            background: COLORS.card,
            border: `1.5px solid ${COLORS.cardBorder}`,
            padding: "24px 28px",
            display: "flex",
            flexDirection: "column",
            gap: 14,
            boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
          }}
        >
          {/* Mode Legend Pills */}
          <div style={{ display: "flex", gap: 14, marginBottom: 4 }}>
            <div
              style={{
                flex: 1,
                padding: "10px 16px",
                borderRadius: 12,
                background: !ilocMode ? "rgba(52,211,153,0.18)" : "rgba(30,41,59,0.5)",
                border: `1.5px solid ${!ilocMode ? COLORS.emerald : "rgba(148,163,184,0.2)"}`,
                fontFamily: MONO_FAMILY,
                fontSize: 19,
                fontWeight: 800,
                color: !ilocMode ? COLORS.emerald : COLORS.muted,
                textAlign: "center",
              }}
            >
              .loc['a':'c'] → 含 'c'（3 行）
            </div>
            <div
              style={{
                flex: 1,
                padding: "10px 16px",
                borderRadius: 12,
                background: ilocMode ? "rgba(244,63,94,0.18)" : "rgba(30,41,59,0.5)",
                border: `1.5px solid ${ilocMode ? COLORS.crimson : "rgba(148,163,184,0.2)"}`,
                fontFamily: MONO_FAMILY,
                fontSize: 19,
                fontWeight: 800,
                color: ilocMode ? COLORS.crimson : COLORS.muted,
                textAlign: "center",
              }}
            >
              .iloc[0:2] → 不含 2（2 行）
            </div>
          </div>

          {/* Column Headers */}
          <div style={{ display: "grid", gridTemplateColumns: "74px 74px 1fr 1fr 132px", gap: 10 }}>
            {["pos", "label", "price", "vol", "切片结果"].map((h, i) => (
              <div
                key={h}
                style={{
                  fontFamily: i === 4 ? FONT_FAMILY : MONO_FAMILY,
                  fontSize: 17,
                  fontWeight: 800,
                  color: i === 0 ? COLORS.crimson : i === 1 ? COLORS.emerald : COLORS.cyan,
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

          {/* 4 Rows */}
          {TABLE_ROWS.map((r) => {
            const locSelected = r.pos <= 2; // a, b, c
            const ilocSelected = r.pos <= 1; // 0, 1
            const isExcludedByIloc = ilocMode && r.pos === 2;
            const isIncludedRightEdge = !ilocMode && locMode && r.pos === 2;

            let bg = "rgba(30,41,59,0.55)";
            let border = "rgba(148,163,184,0.16)";
            let tag = "—";
            let tagColor = COLORS.dim;

            if (ilocMode) {
              if (ilocSelected) {
                bg = "rgba(251,191,36,0.16)";
                border = COLORS.amber;
                tag = "✓ 选中";
                tagColor = COLORS.amber;
              } else if (isExcludedByIloc) {
                bg = "rgba(244,63,94,0.16)";
                border = COLORS.crimson;
                tag = "✕ 不含第2行";
                tagColor = COLORS.crimson;
              }
            } else if (locSelected) {
              bg = "rgba(52,211,153,0.16)";
              border = COLORS.emerald;
              tag = isIncludedRightEdge ? "✓ 含右端点" : "✓ 选中";
              tagColor = COLORS.emerald;
            }

            return (
              <div
                key={r.pos}
                style={{
                  display: "grid",
                  gridTemplateColumns: "74px 74px 1fr 1fr 132px",
                  gap: 10,
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 22,
                    fontWeight: 900,
                    color: ilocMode && ilocSelected ? COLORS.amber : isExcludedByIloc ? COLORS.crimson : COLORS.muted,
                    textAlign: "center",
                    padding: "16px 0",
                    borderRadius: 12,
                    background: bg,
                    border: `1.5px solid ${border}`,
                  }}
                >
                  {r.pos}
                </div>
                <div
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 22,
                    fontWeight: 900,
                    color: !ilocMode && locSelected ? COLORS.emerald : COLORS.text,
                    textAlign: "center",
                    padding: "16px 0",
                    borderRadius: 12,
                    background: bg,
                    border: `1.5px solid ${border}`,
                  }}
                >
                  "{r.label}"
                </div>
                <div
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 22,
                    fontWeight: 700,
                    color: COLORS.text,
                    textAlign: "center",
                    padding: "16px 0",
                    borderRadius: 12,
                    background: bg,
                    border: `1.5px solid ${border}`,
                  }}
                >
                  {r.price}
                </div>
                <div
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 22,
                    fontWeight: 700,
                    color: COLORS.text,
                    textAlign: "center",
                    padding: "16px 0",
                    borderRadius: 12,
                    background: bg,
                    border: `1.5px solid ${border}`,
                  }}
                >
                  {r.vol}
                </div>
                <div
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontSize: 18,
                    fontWeight: 900,
                    color: tagColor,
                    textAlign: "center",
                    padding: "16px 4px",
                    borderRadius: 12,
                    background: bg,
                    border: `1.5px solid ${border}`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {tag}
                </div>
              </div>
            );
          })}

          {/* Bottom Rule Banner */}
          <div
            style={{
              marginTop: "auto",
              padding: "14px 20px",
              borderRadius: 14,
              background: ilocMode ? "rgba(244,63,94,0.12)" : "rgba(52,211,153,0.12)",
              border: `1.5px solid ${ilocMode ? COLORS.crimson : COLORS.emerald}55`,
              fontFamily: FONT_FAMILY,
              fontSize: 21,
              fontWeight: 800,
              color: ilocMode ? COLORS.crimson : COLORS.emerald,
              textAlign: "center",
            }}
          >
            {ilocMode
              ? "⚠️ 切片右边界写错，少一行或多一行，后面全盘皆错！"
              : "💡 口诀：label 名闭区间 [.loc 含右端点] · 位置下标左闭右开 [.iloc 不含右]"}
          </div>
        </div>

        {/* Right CodeWindow */}
        <div style={{ flex: 0.95, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <CodeWindow
            title="02_loc_vs_iloc.py"
            badge={ilocMode ? "左闭右开 (2 行)" : "包含右端点 (3 行)"}
            badgeColor={ilocMode ? COLORS.crimson : COLORS.emerald}
            lines={CODE_LINES}
            visibleLines={visibleLines}
            activeLines={activeLines}
            accentColor={ilocMode ? COLORS.crimson : COLORS.emerald}
            fontSize={22}
            lineHeight={1.65}
            output={
              ilocMode
                ? ["df.iloc[0:2] -> shape (2, 2)  # 行 0, 1", "⚠️ 行 2 ('c') 未被包含！"]
                : frame >= CUE_LOC_SLICE
                ? ["df.loc['a':'c'] -> shape (3, 2)  # a, b, c"]
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
};
