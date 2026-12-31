import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_DATETIME = cueFrame(WORDS, "标准时间", 160);
const CUE_SHIFT = cueFrame(WORDS, "向后错位", 360);
const CUE_DIFF = cueFrame(WORDS, "相邻差值", 500);
const CUE_RESAMPLE = cueFrame(WORDS, "重采样", 740);

const CODE_LINES = [
  "# 1. 构建 DatetimeIndex 时间索引",
  'df["dt"] = pd.to_datetime(df["dt"])',
  'df = df.set_index("dt")',
  "",
  "# 2. 序列移位、差分与涨跌幅",
  'df["prev"] = df["close"].shift(1)      # 向后错位 1 行',
  'df["chg"]  = df["close"].diff()        # 相邻差值',
  'df["ret"]  = df["close"].pct_change()  # 环比涨跌幅',
  "",
  "# 3. 按时间频率重采样（日频 → 月频）",
  'monthly = df["close"].resample("ME").mean()',
];

const TS_ROWS = [
  { dt: "01-01", close: "100", prev: "NaN", diff: "NaN", ret: "NaN" },
  { dt: "01-02", close: "110", prev: "100", diff: "+10", ret: "+10.0%" },
  { dt: "01-03", close: "99", prev: "110", diff: "-11", ret: "-10.0%" },
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();

  const isResample = frame >= CUE_RESAMPLE;

  let visibleLines = 3;
  if (frame >= CUE_SHIFT) visibleLines = 6;
  if (frame >= CUE_DIFF) visibleLines = 8;
  if (frame >= CUE_RESAMPLE) visibleLines = 11;

  let activeLines: number[] = [];
  if (frame >= CUE_RESAMPLE) activeLines = [10, 11];
  else if (frame >= CUE_DIFF) activeLines = [7, 8];
  else if (frame >= CUE_SHIFT) activeLines = [5, 6];
  else if (frame >= CUE_DATETIME) activeLines = [1, 2, 3];

  const accent = isResample ? COLORS.emerald : frame >= CUE_SHIFT ? COLORS.amber : COLORS.cyan;

  return (
    <SceneLayout
      accent={accent}
      badge="01 / SHIFT & RESAMPLE"
      title={
        <>
          时间索引：<span style={{ color: COLORS.amber }}>shift / diff / pct_change</span> 与{" "}
          <span style={{ color: COLORS.emerald }}>resample</span>
        </>
      }
      subtitle="先用 to_datetime 设成 DatetimeIndex，移位差分与降频重采样一键打通"
    >
      {/* Left Visual */}
      <div
        style={{
          flex: 0.98,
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
        {/* Status Banner */}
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
          {isResample
            ? "▶ resample('ME').mean()  日频 → 月频降采样"
            : frame >= CUE_DIFF
            ? "▶ diff() 算差值 · pct_change() 算涨跌幅"
            : frame >= CUE_SHIFT
            ? "▶ shift(1) 整体向下错位 1 行（首行补 NaN）"
            : "▶ DatetimeIndex 是全部时序操作的底座"}
        </div>

        {/* Time Series Shift / Diff Table */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1, justifyContent: "center" }}>
          <div style={{ display: "grid", gridTemplateColumns: "0.95fr 0.85fr 0.9fr 0.85fr 1fr", gap: 6 }}>
            {["DatetimeIndex", "close", "shift(1)", "diff()", "pct_change()"].map((h, i) => (
              <div
                key={h}
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 13,
                  fontWeight: 900,
                  color: i === 0 ? COLORS.cyan : i === 2 ? COLORS.amber : i >= 3 ? COLORS.emerald : COLORS.text,
                  textAlign: "center",
                  padding: "8px 2px",
                  borderRadius: 8,
                  background: "rgba(15,23,42,0.92)",
                  whiteSpace: "nowrap",
                }}
              >
                {h}
              </div>
            ))}
          </div>

          {TS_ROWS.map((r) => (
            <div key={r.dt} style={{ display: "grid", gridTemplateColumns: "0.95fr 0.85fr 0.9fr 0.85fr 1fr", gap: 6 }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 900, color: COLORS.cyan, textAlign: "center", padding: "12px 0", borderRadius: 9, background: "rgba(56,189,248,0.12)", border: "1px solid rgba(56,189,248,0.35)" }}>
                {r.dt}
              </div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 800, color: COLORS.text, textAlign: "center", padding: "12px 0", borderRadius: 9, background: "rgba(30,41,59,0.75)" }}>
                {r.close}
              </div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 900, color: r.prev === "NaN" ? COLORS.crimson : COLORS.amber, textAlign: "center", padding: "12px 0", borderRadius: 9, background: frame >= CUE_SHIFT && !isResample ? "rgba(251,191,36,0.16)" : "rgba(30,41,59,0.65)", border: `1.5px solid ${frame >= CUE_SHIFT && !isResample ? COLORS.amber : "transparent"}` }}>
                {r.prev}
              </div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 900, color: r.diff === "NaN" ? COLORS.crimson : COLORS.emerald, textAlign: "center", padding: "12px 0", borderRadius: 9, background: frame >= CUE_DIFF && !isResample ? "rgba(52,211,153,0.16)" : "rgba(30,41,59,0.65)", border: `1.5px solid ${frame >= CUE_DIFF && !isResample ? COLORS.emerald : "transparent"}` }}>
                {r.diff}
              </div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 900, color: r.ret === "NaN" ? COLORS.crimson : COLORS.emerald, textAlign: "center", padding: "12px 0", borderRadius: 9, background: frame >= CUE_DIFF && !isResample ? "rgba(52,211,153,0.16)" : "rgba(30,41,59,0.65)", border: `1.5px solid ${frame >= CUE_DIFF && !isResample ? COLORS.emerald : "transparent"}` }}>
                {r.ret}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Resample Card */}
        <div
          style={{
            padding: "14px 18px",
            borderRadius: 14,
            background: isResample ? "rgba(52,211,153,0.16)" : "rgba(15,23,42,0.7)",
            border: `1.5px solid ${isResample ? COLORS.emerald : "rgba(148,163,184,0.22)"}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: 800, color: isResample ? COLORS.emerald : COLORS.muted }}>
            降频重采样 resample("W" / "ME")
          </span>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 900, color: COLORS.text }}>
            日频 3 行 → 2026-01: 103.0
          </span>
        </div>
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.02, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="01_shift_resample.py"
          badge={isResample ? "resample('ME')" : "shift / diff"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={19}
          lineHeight={1.55}
          output={
            isResample
              ? ["2026-01-31    103.00  # 月度均价自动聚合"]
              : frame >= CUE_DIFF
              ? ["01-02: diff=+10, ret=+10.0% | 01-03: diff=-11, ret=-10.0%"]
              : undefined
          }
        />
      </div>
    </SceneLayout>
  );
};
