import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_SORT = cueFrame(WORDS, "sort_values", 180);
const CUE_SHIFT = cueFrame(WORDS, "上一笔", 420);
const CUE_ROLL = cueFrame(WORDS, "滑动均额", 560);
const CUE_SHARE = cueFrame(WORDS, "消费占比", 840);

const CODE_LINES = [
  "# 1. 动手前必须按用户 + 时间严格排序！",
  'df = df.sort_values(["uid", "dt"])',
  "",
  "# 2. 特征 1：用户上一笔订单金额",
  'df["prev_amt"] = df.groupby("uid")["amount"].shift(1)',
  "",
  "# 3. 特征 2：近 3 单历史均额（先 shift(1) 隔绝当天！）",
  'df["ma3_past"] = df.groupby("uid")["amount"].transform(',
  "    lambda s: s.shift(1).rolling(3, min_periods=1).mean()",
  ")",
  "",
  "# 4. 特征 3：本单占该用户总消费比例",
  'df["amt_share"] = df["amount"] / df.groupby("uid")["amount"].transform("sum")',
];

const FEAT_ROWS = [
  { dt: "01-01", amt: "100", prev: "NaN", ma3: "NaN", share: "17%" },
  { dt: "01-05", amt: "200", prev: "100", ma3: "100.0", share: "33%" },
  { dt: "01-09", amt: "300", prev: "200", ma3: "150.0", share: "50%" },
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();

  let visibleLines = 2;
  if (frame >= CUE_SHIFT) visibleLines = 5;
  if (frame >= CUE_ROLL) visibleLines = 10;
  if (frame >= CUE_SHARE) visibleLines = 13;

  let activeLines: number[] = [];
  if (frame >= CUE_SHARE) activeLines = [12, 13];
  else if (frame >= CUE_ROLL) activeLines = [7, 8, 9, 10];
  else if (frame >= CUE_SHIFT) activeLines = [4, 5];
  else if (frame >= CUE_SORT) activeLines = [1, 2];

  const accent =
    frame >= CUE_SHARE
      ? COLORS.violet
      : frame >= CUE_ROLL
      ? COLORS.emerald
      : frame >= CUE_SHIFT
      ? COLORS.amber
      : COLORS.cyan;

  return (
    <SceneLayout
      accent={accent}
      badge="03 / FEATURE ENGINEERING"
      title={
        <>
          组内时序特征：<span style={{ color: COLORS.amber }}>shift(1)</span> +{" "}
          <span style={{ color: COLORS.emerald }}>rolling</span> +{" "}
          <span style={{ color: COLORS.violet }}>transform</span>
        </>
      }
      subtitle="先 sort_values 排好序，组内历史特征严格错位隔绝当天信息"
    >
      {/* Left Visual: Live Feature Table for uid=101 */}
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
          {frame >= CUE_SHARE
            ? "▶ uid=101 总消费 600 → 占比 17% / 33% / 50%"
            : frame >= CUE_ROLL
            ? "▶ 01-09 的 ma3_past = mean(100, 200) = 150.0（不含当天 300！）"
            : frame >= CUE_SHIFT
            ? "▶ prev_amt 精准拿到同用户上一笔金额"
            : "▶ sort_values(['uid', 'dt']) 确保时间严格递增"}
        </div>

        {/* Table */}
        <div style={{ display: "flex", flexDirection: "column", gap: 9, flex: 1, justifyContent: "center" }}>
          <div style={{ display: "grid", gridTemplateColumns: "0.9fr 0.85fr 0.95fr 1fr 0.95fr", gap: 6 }}>
            {["dt", "amount", "prev_amt", "ma3_past", "amt_share"].map((h, i) => (
              <div
                key={h}
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 14,
                  fontWeight: 900,
                  color: i === 2 ? COLORS.amber : i === 3 ? COLORS.emerald : i === 4 ? COLORS.violet : COLORS.cyan,
                  textAlign: "center",
                  padding: "8px 2px",
                  borderRadius: 8,
                  background: "rgba(15,23,42,0.92)",
                }}
              >
                {h}
              </div>
            ))}
          </div>

          {FEAT_ROWS.map((r) => (
            <div key={r.dt} style={{ display: "grid", gridTemplateColumns: "0.9fr 0.85fr 0.95fr 1fr 0.95fr", gap: 6 }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 800, color: COLORS.cyan, textAlign: "center", padding: "13px 0", borderRadius: 9, background: "rgba(30,41,59,0.75)" }}>{r.dt}</div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 900, color: COLORS.text, textAlign: "center", padding: "13px 0", borderRadius: 9, background: "rgba(30,41,59,0.75)" }}>{r.amt}</div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 900, color: r.prev === "NaN" ? COLORS.muted : COLORS.amber, textAlign: "center", padding: "13px 0", borderRadius: 9, background: frame >= CUE_SHIFT && frame < CUE_ROLL ? "rgba(251,191,36,0.18)" : "rgba(30,41,59,0.65)", border: `1.5px solid ${frame >= CUE_SHIFT && frame < CUE_ROLL ? COLORS.amber : "transparent"}` }}>{r.prev}</div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 900, color: r.ma3 === "NaN" ? COLORS.muted : COLORS.emerald, textAlign: "center", padding: "13px 0", borderRadius: 9, background: frame >= CUE_ROLL && frame < CUE_SHARE ? "rgba(52,211,153,0.18)" : "rgba(30,41,59,0.65)", border: `1.5px solid ${frame >= CUE_ROLL && frame < CUE_SHARE ? COLORS.emerald : "transparent"}` }}>{r.ma3}</div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 900, color: COLORS.violet, textAlign: "center", padding: "13px 0", borderRadius: 9, background: frame >= CUE_SHARE ? "rgba(129,140,248,0.18)" : "rgba(30,41,59,0.65)", border: `1.5px solid ${frame >= CUE_SHARE ? COLORS.violet : "transparent"}` }}>{r.share}</div>
            </div>
          ))}
        </div>

        <div
          style={{
            padding: "12px 16px",
            borderRadius: 12,
            background: "rgba(52,211,153,0.12)",
            border: "1.5px solid rgba(52,211,153,0.45)",
            fontFamily: FONT_FAMILY,
            fontSize: 18,
            fontWeight: 800,
            color: COLORS.emerald,
            textAlign: "center",
          }}
        >
          三列高价值特征均保持原表行数，直接喂给 LightGBM / XGBoost！
        </div>
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.02, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="03_group_features.py"
          badge={frame >= CUE_SHARE ? "transform('sum')" : frame >= CUE_ROLL ? "shift + rolling" : "sort + shift"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.5}
          output={
            frame >= CUE_SHARE
              ? ["Added 3 lag/rolling/share features (zero target leakage)"]
              : ["Grouped strictly by uid, sorted by dt ascending"]
          }
        />
      </div>
    </SceneLayout>
  );
};
