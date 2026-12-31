import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { Backdrop } from "../components/Backdrop";
import { CodeWindow } from "../components/CodeWindow";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_PIVOT = cueFrame(WORDS, "长表转宽表", 200);
const CUE_PIVOT_TABLE = cueFrame(WORDS, "pivot_table", 460);
const CUE_AGGFUNC = cueFrame(WORDS, "aggfunc", 540);
const CUE_MELT = cueFrame(WORDS, "宽表转长表", 710);

const CODE_LINES = [
  "# 1. 长表 → 宽表（无重复键）",
  'wide = long.pivot(index="date", columns="city", values="sales")',
  "",
  "# 2. 有重复键会报错 → 换 pivot_table + aggfunc",
  "wide = long.pivot_table(",
  '    index="date", columns="city",',
  '    values="sales", aggfunc="sum"',
  ")",
  "",
  "# 3. 宽表 → 长表（镜像逆操作）",
  'pd.melt(wide, id_vars=["date"], var_name="city", value_name="sales")',
];

const LONG_ROWS = [
  { date: "01-01", city: "BJ", sales: "120" },
  { date: "01-01", city: "SH", sales: "150" },
  { date: "01-02", city: "BJ", sales: "180" },
  { date: "01-02", city: "SH", sales: "210" },
];

const WIDE_ROWS = [
  { date: "01-01", bj: "120", sh: "150" },
  { date: "01-02", bj: "180", sh: "210" },
];

export const Scene3PivotMelt: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const headerY = interpolate(enter, [0, 1], [-18, 0]);

  const isPivotTable = frame >= CUE_PIVOT_TABLE && frame < CUE_MELT;
  const isMelt = frame >= CUE_MELT;

  let visibleLines = 2;
  if (frame >= CUE_PIVOT_TABLE) visibleLines = 8;
  if (frame >= CUE_MELT) visibleLines = 11;

  let activeLines: number[] = [];
  if (isMelt) activeLines = [10, 11];
  else if (frame >= CUE_AGGFUNC) activeLines = [7];
  else if (isPivotTable) activeLines = [4, 5, 6, 7, 8];
  else if (frame >= CUE_PIVOT) activeLines = [1, 2];

  const accent = isMelt ? COLORS.violet : isPivotTable ? COLORS.emerald : COLORS.cyan;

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
            数据重塑：<span style={{ color: COLORS.emerald }}>pivot / pivot_table</span> ↔{" "}
            <span style={{ color: COLORS.violet }}>pd.melt</span>
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 600, color: COLORS.muted, marginTop: 6 }}>
            长表转宽表做报表 · 有重复记录换 pivot_table 聚合 · 宽转长用 melt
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
          03 / RESHAPE
        </div>
      </div>

      {/* Main Split Content */}
      <div
        style={{
          position: "absolute",
          top: 222,
          left: 72,
          right: 72,
          bottom: 185,
          display: "flex",
          gap: 34,
          alignItems: "stretch",
        }}
      >
        {/* Left Visual: Long <-> Wide Transformation */}
        <div
          style={{
            flex: 0.96,
            borderRadius: 22,
            background: COLORS.card,
            border: `1.5px solid ${COLORS.cardBorder}`,
            padding: "22px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
          }}
        >
          {/* Direction Banner */}
          <div
            style={{
              padding: "10px 16px",
              borderRadius: 12,
              background: `${accent}1a`,
              border: `1.5px solid ${accent}66`,
              fontFamily: MONO_FAMILY,
              fontSize: 19,
              fontWeight: 900,
              color: accent,
              textAlign: "center",
            }}
          >
            {isMelt
              ? "◀ pd.melt(id_vars=['date'])  宽表转长表"
              : isPivotTable
              ? "▶ pivot_table(..., aggfunc='sum')  重复键自动聚合"
              : "▶ pivot(index, columns, values)  长表转宽表"}
          </div>

          {/* Long Table & Wide Table Side-by-Side */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, flex: 1 }}>
            {/* Long Table */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 900, color: isMelt ? COLORS.violet : COLORS.cyan, textAlign: "center", marginBottom: 2 }}>
                长表 (Long)
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 0.7fr 0.8fr", gap: 5 }}>
                {["date", "city", "sales"].map((h) => (
                  <div key={h} style={{ fontFamily: MONO_FAMILY, fontSize: 14, fontWeight: 800, color: COLORS.amber, textAlign: "center", padding: "6px 0", borderRadius: 7, background: "rgba(15,23,42,0.9)" }}>
                    {h}
                  </div>
                ))}
              </div>
              {LONG_ROWS.map((r, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 0.7fr 0.8fr", gap: 5 }}>
                  <div style={{ fontFamily: MONO_FAMILY, fontSize: 15, fontWeight: 700, color: COLORS.text, textAlign: "center", padding: "8px 0", borderRadius: 7, background: "rgba(30,41,59,0.75)" }}>{r.date}</div>
                  <div style={{ fontFamily: MONO_FAMILY, fontSize: 15, fontWeight: 800, color: COLORS.cyan, textAlign: "center", padding: "8px 0", borderRadius: 7, background: "rgba(30,41,59,0.75)" }}>{r.city}</div>
                  <div style={{ fontFamily: MONO_FAMILY, fontSize: 15, fontWeight: 800, color: COLORS.emerald, textAlign: "center", padding: "8px 0", borderRadius: 7, background: "rgba(30,41,59,0.75)" }}>{r.sales}</div>
                </div>
              ))}
            </div>

            {/* Direction Arrow */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flexShrink: 0 }}>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 28, fontWeight: 900, color: accent }}>
                {isMelt ? "←" : "→"}
              </span>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 14, fontWeight: 800, color: accent }}>
                {isMelt ? "melt" : isPivotTable ? "agg" : "pivot"}
              </span>
            </div>

            {/* Wide Table */}
            <div style={{ flex: 0.95, display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 900, color: !isMelt ? COLORS.emerald : COLORS.muted, textAlign: "center", marginBottom: 2 }}>
                宽表 (Wide)
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 0.8fr 0.8fr", gap: 5 }}>
                {["date", "BJ", "SH"].map((h, idx) => (
                  <div key={h} style={{ fontFamily: MONO_FAMILY, fontSize: 14, fontWeight: 800, color: idx === 0 ? COLORS.amber : COLORS.cyan, textAlign: "center", padding: "6px 0", borderRadius: 7, background: "rgba(15,23,42,0.9)" }}>
                    {h}
                  </div>
                ))}
              </div>
              {WIDE_ROWS.map((r) => (
                <div key={r.date} style={{ display: "grid", gridTemplateColumns: "1fr 0.8fr 0.8fr", gap: 5 }}>
                  <div style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 800, color: COLORS.amber, textAlign: "center", padding: "14px 0", borderRadius: 8, background: "rgba(30,41,59,0.75)" }}>{r.date}</div>
                  <div style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 900, color: COLORS.emerald, textAlign: "center", padding: "14px 0", borderRadius: 8, background: "rgba(52,211,153,0.14)", border: "1px solid rgba(52,211,153,0.4)" }}>{r.bj}</div>
                  <div style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 900, color: COLORS.emerald, textAlign: "center", padding: "14px 0", borderRadius: 8, background: "rgba(52,211,153,0.14)", border: "1px solid rgba(52,211,153,0.4)" }}>{r.sh}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Comparison Strip */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ padding: "10px 12px", borderRadius: 12, background: isPivotTable ? "rgba(52,211,153,0.16)" : "rgba(15,23,42,0.7)", border: `1.5px solid ${isPivotTable ? COLORS.emerald : "rgba(148,163,184,0.2)"}`, fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 800, color: isPivotTable ? COLORS.emerald : COLORS.muted, textAlign: "center" }}>
              重复键？用 pivot_table + aggfunc
            </div>
            <div style={{ padding: "10px 12px", borderRadius: 12, background: isMelt ? "rgba(129,140,248,0.16)" : "rgba(15,23,42,0.7)", border: `1.5px solid ${isMelt ? COLORS.violet : "rgba(148,163,184,0.2)"}`, fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 800, color: isMelt ? COLORS.violet : COLORS.muted, textAlign: "center" }}>
              喂模型？用 pd.melt 折叠成长表
            </div>
          </div>
        </div>

        {/* Right CodeWindow */}
        <div style={{ flex: 1.06, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <CodeWindow
            title="03_pivot_melt.py"
            badge={isMelt ? "pd.melt" : isPivotTable ? "pivot_table" : "pivot"}
            badgeColor={accent}
            lines={CODE_LINES}
            visibleLines={visibleLines}
            activeLines={activeLines}
            accentColor={accent}
            fontSize={18}
            lineHeight={1.58}
            output={
              isMelt
                ? ["4 rows × 3 cols: [date, city, sales]"]
                : isPivotTable
                ? ["aggfunc='sum' -> 重复组合自动求和，零报错"]
                : ["wide.shape -> (2, 2)  # index=date, cols=[BJ, SH]"]
            }
          />
        </div>
      </div>
    </div>
  );
};
