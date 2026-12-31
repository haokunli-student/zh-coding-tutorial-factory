import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_TRAP = cueFrame(WORDS, "性能大坑", 110);
const CUE_SLOW = cueFrame(WORDS, "逐组循环", 300);
const CUE_RULE = cueFrame(WORDS, "性能铁律", 620);
const CUE_WHEN = cueFrame(WORDS, "访问多列", 840);

const CODE_LINES = [
  "# ❌ 性能大坑：Python 逐组循环，丢掉 C 级向量化！",
  'df.groupby("dept")["sales"].apply(lambda x: x.mean())',
  "# 10万行耗时：~1,800 ms（卡顿几十倍！）",
  "",
  "# ✅ 优先内置向量化：agg / transform / 算术表达式",
  'df.groupby("dept")["sales"].transform("mean")',
  "# 10万行耗时：~12 ms（提速 150 倍！）",
  "",
  "# ✅ 何时必须用 apply：跨多列复杂自定义逻辑",
  "def weighted_avg(g):",
  '    return (g["price"] * g["vol"]).sum() / g["vol"].sum()',
  'df.groupby("dept").apply(weighted_avg)',
];

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();

  const showRule = frame >= CUE_RULE;
  const showWhen = frame >= CUE_WHEN;

  let visibleLines = 3;
  if (frame >= CUE_RULE) visibleLines = 7;
  if (frame >= CUE_WHEN) visibleLines = 12;

  let activeLines: number[] = [];
  if (frame >= CUE_WHEN) activeLines = [9, 10, 11, 12];
  else if (frame >= CUE_RULE) activeLines = [5, 6, 7];
  else if (frame >= CUE_SLOW) activeLines = [2, 3];
  else if (frame >= CUE_TRAP) activeLines = [1, 2];

  const accent = showWhen ? COLORS.cyan : showRule ? COLORS.emerald : COLORS.crimson;

  return (
    <SceneLayout
      accent={accent}
      badge="04 / APPLY PERFORMANCE"
      title={
        <>
          性能大坑：乱用 <span style={{ color: COLORS.crimson }}>groupby.apply</span> 慢几十倍
        </>
      }
      subtitle="能用内置 agg / transform 绝不用 apply · 跨多列复杂逻辑才亮王牌"
    >
      {/* Left Visual: Speed Bar Benchmark & Decision Rules */}
      <div style={{ flex: 0.98, display: "flex", flexDirection: "column", gap: 18, justifyContent: "center" }}>
        {/* Benchmark Card */}
        <div
          style={{
            borderRadius: 20,
            background: showRule ? "rgba(244,63,94,0.06)" : "rgba(244,63,94,0.13)",
            border: `2px solid ${showRule ? "rgba(244,63,94,0.32)" : COLORS.crimson}`,
            padding: "20px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.crimson }}>
              ⏱️ 10 万行分组均值耗时对比
            </span>
            <span style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 800, color: COLORS.crimson, padding: "4px 10px", borderRadius: 8, background: "rgba(244,63,94,0.2)" }}>
              ~150× 差距
            </span>
          </div>

          {/* Slow bar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 800 }}>
              <span style={{ color: COLORS.crimson }}>apply(lambda x: x.mean())</span>
              <span style={{ color: COLORS.crimson }}>~1,800 ms</span>
            </div>
            <div style={{ height: 18, borderRadius: 9, background: "rgba(15,23,42,0.9)", overflow: "hidden" }}>
              <div style={{ width: "96%", height: "100%", borderRadius: 9, background: COLORS.crimson }} />
            </div>
          </div>

          {/* Fast bar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 800 }}>
              <span style={{ color: COLORS.emerald }}>transform("mean") / agg("mean")</span>
              <span style={{ color: COLORS.emerald }}>~12 ms</span>
            </div>
            <div style={{ height: 18, borderRadius: 9, background: "rgba(15,23,42,0.9)", overflow: "hidden" }}>
              <div style={{ width: "5%", height: "100%", borderRadius: 9, background: COLORS.emerald }} />
            </div>
          </div>
        </div>

        {/* Rule 1: Vectorized first */}
        <div
          style={{
            borderRadius: 18,
            padding: "18px 22px",
            background: showRule && !showWhen ? "rgba(52,211,153,0.14)" : COLORS.card,
            border: `2px solid ${showRule && !showWhen ? COLORS.emerald : showRule ? "rgba(52,211,153,0.45)" : COLORS.cardBorder}`,
            opacity: showRule ? 1 : 0.42,
          }}
        >
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 21, fontWeight: 900, color: COLORS.emerald, marginBottom: 6 }}>
            ✅ 铁律 1：优先内置向量化（C / Cython 加速）
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 18, color: COLORS.text }}>
            sum / mean / std / count / rank / transform 全部走底层 C 引擎
          </div>
        </div>

        {/* Rule 2: When to use apply */}
        <div
          style={{
            borderRadius: 18,
            padding: "18px 22px",
            background: showWhen ? "rgba(56,189,248,0.14)" : COLORS.card,
            border: `2px solid ${showWhen ? COLORS.cyan : COLORS.cardBorder}`,
            opacity: showWhen ? 1 : 0.42,
          }}
        >
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 21, fontWeight: 900, color: COLORS.cyan, marginBottom: 6 }}>
            🃏 铁律 2：何时才用 apply（最后王牌）
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 18, color: COLORS.text }}>
            需要同时访问多列（如 price × vol 加权均值）或复杂分支逻辑
          </div>
        </div>
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.02, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="04_apply_vs_vectorized.py"
          badge={showWhen ? "Multi-Col Apply" : showRule ? "Vectorized Fast" : "Python Loop Slow"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={19}
          lineHeight={1.52}
          output={
            showWhen
              ? ["AI: 156.0 | Fin: 128.4  # 跨多列加权均值，apply 不可替代"]
              : showRule
              ? ["12 ms vs 1800 ms  # 内置向量化提速 150 倍！"]
              : ["⚠️ 逐组 Python 循环，大数据量直接卡死"]
          }
        />
      </div>
    </SceneLayout>
  );
};
