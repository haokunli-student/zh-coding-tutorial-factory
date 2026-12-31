import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[2].words;
const CUE_ISNA = cueFrame(WORDS, "第一步", 180);
const CUE_DROPNA = cueFrame(WORDS, "第二步", 320);
const CUE_FILLNA = cueFrame(WORDS, "第三步", 520);
const CUE_INTERP = cueFrame(WORDS, "第四步", 820);

const CODE_LINES = [
  "# 1. 检测缺失值（数值 NaN / 时间 NaT）",
  "df.isna().sum()          # 统计每列空值个数",
  'df[df["price"].notna()]  # 筛选非空记录',
  "",
  "# 2. 精准删除（按轴、条件与关键列）",
  'df.dropna(axis=0, how="any", subset=["price", "dt"])',
  "",
  "# 3. 填充（固定值 / 时序前向沿用加 limit / 后向补齐）",
  'df["vol"].fillna(0)',
  'df["price"].ffill(limit=2)   # 最多连续沿用 2 行',
  'df["price"].bfill()          # 向前补齐（非预测场景）',
  "",
  "# 4. 平滑插值（线性 / 时间比例）",
  'df["price"].interpolate(method="linear")',
];

const STEPS = [
  {
    num: "01",
    name: "检测：isna() / notna()",
    desc: "数值空值 NaN、时间空值 NaT 一网打尽",
    cue: CUE_ISNA,
    color: COLORS.cyan,
  },
  {
    num: "02",
    name: "删除：dropna(axis, how, subset)",
    desc: "用 subset 锁死关键列，避免误删整张表",
    cue: CUE_DROPNA,
    color: COLORS.crimson,
  },
  {
    num: "03",
    name: "填充：fillna / ffill(limit) / bfill",
    desc: "时序优先 ffill + limit 限制连续沿用上限",
    cue: CUE_FILLNA,
    color: COLORS.amber,
  },
  {
    num: "04",
    name: "插值：interpolate()",
    desc: "按线性或时间轴平滑补全中间断点（10 → 20 → 30）",
    cue: CUE_INTERP,
    color: COLORS.emerald,
  },
];

export const Scene3: React.FC = () => {
  const frame = useCurrentFrame();

  let visibleLines = 3;
  if (frame >= CUE_DROPNA) visibleLines = 6;
  if (frame >= CUE_FILLNA) visibleLines = 11;
  if (frame >= CUE_INTERP) visibleLines = 14;

  let activeLines: number[] = [];
  if (frame >= CUE_INTERP) activeLines = [13, 14];
  else if (frame >= CUE_FILLNA) activeLines = [8, 9, 10, 11];
  else if (frame >= CUE_DROPNA) activeLines = [5, 6];
  else if (frame >= CUE_ISNA) activeLines = [1, 2, 3];

  const accent =
    frame >= CUE_INTERP
      ? COLORS.emerald
      : frame >= CUE_FILLNA
      ? COLORS.amber
      : frame >= CUE_DROPNA
      ? COLORS.crimson
      : COLORS.cyan;

  return (
    <SceneLayout
      accent={accent}
      badge="03 / MISSING VALUES"
      title={
        <>
          缺失值（<span style={{ color: COLORS.crimson }}>NaN / NaT</span>）四步全流程处理
        </>
      }
      subtitle="检测 isna → 精准删 dropna → 限次填 ffill(limit) → 平滑插值 interpolate"
    >
      {/* Left Visual: 4-Step Pipeline */}
      <div style={{ flex: 0.96, display: "flex", flexDirection: "column", gap: 14, justifyContent: "center" }}>
        {STEPS.map((st, idx) => {
          const active = frame >= st.cue;
          const nextCue = idx < STEPS.length - 1 ? STEPS[idx + 1].cue : 9999;
          const isCurrent = active && frame < nextCue;

          return (
            <div
              key={st.num}
              style={{
                borderRadius: 18,
                padding: "16px 20px",
                background: isCurrent ? `${st.color}1c` : COLORS.card,
                border: `2px solid ${isCurrent ? st.color : active ? `${st.color}66` : COLORS.cardBorder}`,
                opacity: active ? 1 : 0.42,
                display: "flex",
                alignItems: "center",
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: `${st.color}22`,
                  border: `1.5px solid ${st.color}`,
                  fontFamily: MONO_FAMILY,
                  fontSize: 20,
                  fontWeight: 900,
                  color: st.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {st.num}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 19, fontWeight: 900, color: st.color }}>
                  {st.name}
                </div>
                <div style={{ fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 600, color: COLORS.text }}>
                  {st.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="03_missing_values.py"
          badge={
            frame >= CUE_INTERP
              ? "interpolate()"
              : frame >= CUE_FILLNA
              ? "fillna / ffill"
              : frame >= CUE_DROPNA
              ? "dropna()"
              : "isna / notna"
          }
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.48}
          output={
            frame >= CUE_INTERP
              ? ["[10.0, NaN, 30.0] -> [10.0, 20.0, 30.0]  # 线性平滑补全"]
              : frame >= CUE_FILLNA
              ? ["ffill(limit=2) -> 防止长停牌/断流被无限沿用"]
              : ["price: 2 missing | dt: 1 NaT"]
          }
        />
      </div>
    </SceneLayout>
  );
};
