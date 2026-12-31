import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_PIVOT = cueFrame(WORDS, "长表转宽表", 180);
const CUE_PIVOT_TABLE = cueFrame(WORDS, "pivot_table", 460);
const CUE_AGGFUNC = cueFrame(WORDS, "aggfunc", 540);
const CUE_MELT = cueFrame(WORDS, "宽表转长表", 700);
const CUE_MULTI = cueFrame(WORDS, "多层索引", 980);
const CUE_SET_IDX = cueFrame(WORDS, "set_index", 1050);

const CODE_LINES = [
  "# 1. 长表 → 宽表（重复键换 pivot_table + aggfunc）",
  'wide = long.pivot(index="date", columns="city", values="sales")',
  'wide = long.pivot_table(index="date", columns="city",',
  '                        values="sales", aggfunc="sum")',
  "",
  "# 2. 宽表 → 长表（先 reset_index 再 pd.melt）",
  'pd.melt(wide.reset_index(), id_vars=["date"],',
  '        var_name="city", value_name="sales")',
  "",
  "# 3. 多层索引 MultiIndex：set_index / .loc / reset_index",
  'mi = long.set_index(["date", "city"])',
  'mi.loc[("01-01", "BJ")]   # 元组精准定位',
  "mi.reset_index()          # 一键打平还原普通列",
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

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();

  const isPivotTable = frame >= CUE_PIVOT_TABLE && frame < CUE_MELT;
  const isMelt = frame >= CUE_MELT && frame < CUE_MULTI;
  const isMulti = frame >= CUE_MULTI;

  let visibleLines = 2;
  if (frame >= CUE_PIVOT_TABLE) visibleLines = 4;
  if (frame >= CUE_MELT) visibleLines = 8;
  if (frame >= CUE_MULTI) visibleLines = 13;

  let activeLines: number[] = [];
  if (frame >= CUE_SET_IDX) activeLines = [11, 12, 13];
  else if (isMulti) activeLines = [10, 11];
  else if (isMelt) activeLines = [6, 7, 8];
  else if (frame >= CUE_AGGFUNC) activeLines = [4];
  else if (isPivotTable) activeLines = [3, 4];
  else if (frame >= CUE_PIVOT) activeLines = [1, 2];

  const accent = isMulti
    ? COLORS.amber
    : isMelt
    ? COLORS.violet
    : isPivotTable
    ? COLORS.emerald
    : COLORS.cyan;

  return (
    <SceneLayout
      accent={accent}
      badge="03 / RESHAPE & INDEX"
      title={
        <>
          数据重塑：<span style={{ color: COLORS.emerald }}>pivot / melt</span> 与{" "}
          <span style={{ color: COLORS.amber }}>MultiIndex</span>
        </>
      }
      subtitle="长宽表互转（pivot_table / melt）· 多层索引读写（set_index / reset_index）"
    >
      {/* Left Visual */}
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
            fontSize: 18,
            fontWeight: 900,
            color: accent,
            textAlign: "center",
          }}
        >
          {isMulti
            ? "▶ MultiIndex：set_index 建多层 · .loc[元组] 查 · reset_index 打平"
            : isMelt
            ? "◀ wide.reset_index() → pd.melt()  宽表转长表"
            : isPivotTable
            ? "▶ pivot_table(..., aggfunc='sum')  重复键自动聚合"
            : "▶ pivot(index, columns, values)  长表转宽表"}
        </div>

        {!isMulti ? (
          <>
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
                宽转长？先 reset_index 再 melt
              </div>
            </div>
          </>
        ) : (
          /* MultiIndex Visual */
          <div style={{ display: "flex", flexDirection: "column", gap: 14, flex: 1, justifyContent: "center" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 0.9fr 1fr", gap: 8 }}>
              {["level 0 (date)", "level 1 (city)", "sales"].map((h, idx) => (
                <div
                  key={h}
                  style={{
                    fontFamily: MONO_FAMILY,
                    fontSize: 15,
                    fontWeight: 900,
                    color: idx < 2 ? COLORS.amber : COLORS.cyan,
                    textAlign: "center",
                    padding: "8px 0",
                    borderRadius: 9,
                    background: idx < 2 ? "rgba(251,191,36,0.14)" : "rgba(56,189,248,0.12)",
                    border: `1px solid ${idx < 2 ? "rgba(251,191,36,0.45)" : "rgba(56,189,248,0.35)"}`,
                  }}
                >
                  {h}
                </div>
              ))}
            </div>

            {LONG_ROWS.map((r, i) => {
              const hit = i === 0;
              return (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 0.9fr 1fr", gap: 8 }}>
                  <div
                    style={{
                      fontFamily: MONO_FAMILY,
                      fontSize: 18,
                      fontWeight: 900,
                      color: COLORS.amber,
                      textAlign: "center",
                      padding: "11px 0",
                      borderRadius: 9,
                      background: hit ? "rgba(251,191,36,0.22)" : "rgba(30,41,59,0.65)",
                      border: `1.5px solid ${hit ? COLORS.amber : "rgba(148,163,184,0.18)"}`,
                    }}
                  >
                    {r.date}
                  </div>
                  <div
                    style={{
                      fontFamily: MONO_FAMILY,
                      fontSize: 18,
                      fontWeight: 900,
                      color: hit ? COLORS.amber : COLORS.cyan,
                      textAlign: "center",
                      padding: "11px 0",
                      borderRadius: 9,
                      background: hit ? "rgba(251,191,36,0.22)" : "rgba(30,41,59,0.65)",
                      border: `1.5px solid ${hit ? COLORS.amber : "rgba(148,163,184,0.18)"}`,
                    }}
                  >
                    {r.city}
                  </div>
                  <div
                    style={{
                      fontFamily: MONO_FAMILY,
                      fontSize: 19,
                      fontWeight: 900,
                      color: hit ? COLORS.emerald : COLORS.text,
                      textAlign: "center",
                      padding: "11px 0",
                      borderRadius: 9,
                      background: hit ? "rgba(52,211,153,0.2)" : "rgba(30,41,59,0.65)",
                      border: `1.5px solid ${hit ? COLORS.emerald : "rgba(148,163,184,0.18)"}`,
                    }}
                  >
                    {r.sales} {hit ? "← 命中" : ""}
                  </div>
                </div>
              );
            })}

            <div
              style={{
                padding: "10px 14px",
                borderRadius: 12,
                background: "rgba(52,211,153,0.13)",
                border: "1.5px solid rgba(52,211,153,0.45)",
                fontFamily: MONO_FAMILY,
                fontSize: 17,
                fontWeight: 800,
                color: COLORS.emerald,
                textAlign: "center",
              }}
            >
              set_index() 建多层 ↔ reset_index() 一键打平
            </div>
          </div>
        )}
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.06, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="03_reshape_multiindex.py"
          badge={isMulti ? "MultiIndex" : isMelt ? "pd.melt" : isPivotTable ? "pivot_table" : "pivot"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.48}
          output={
            isMulti
              ? ['mi.loc[("01-01", "BJ")] -> sales: 120', "mi.reset_index() -> 还原为 3 列普通表"]
              : isMelt
              ? ["4 rows × 3 cols: [date, city, sales]"]
              : isPivotTable
              ? ["aggfunc='sum' -> 重复组合自动求和，零报错"]
              : ["wide.shape -> (2, 2)  # index=date, cols=[BJ, SH]"]
          }
        />
      </div>
    </SceneLayout>
  );
};
