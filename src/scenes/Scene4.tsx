import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_TRAP = cueFrame(WORDS, "致命大坑", 90);
const CUE_LEAK = cueFrame(WORDS, "目标泄露", 320);
const CUE_SAFE = cueFrame(WORDS, "记住红线", 490);
const CUE_CHAIN = cueFrame(WORDS, "面条代码", 680);

const CODE_LINES = [
  "# ❌ 隐蔽大坑：rolling 包含当天值 → 目标泄露！",
  'df["bad_ma"]  = df["amount"].rolling(3).mean()',
  "# ✅ 红线写法：必须先 shift(1) 再 rolling！",
  'df["good_ma"] = df["amount"].shift(1).rolling(3).mean()',
  "",
  "# ✅ 工业级重构：Method Chaining 告别 df1/df2/df3",
  "feat = (",
  "    orders",
  '    .drop_duplicates(subset=["order_id"])',
  '    .dropna(subset=["uid", "dt"])',
  "    .pipe(add_group_features)",
  '    .assign(is_big=lambda d: (d["amount"] > 200).astype("int8"))',
  ")",
];

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();

  const isSafe = frame >= CUE_SAFE && frame < CUE_CHAIN;
  const isChain = frame >= CUE_CHAIN;

  let visibleLines = 2;
  if (frame >= CUE_SAFE) visibleLines = 4;
  if (frame >= CUE_CHAIN) visibleLines = 13;

  let activeLines: number[] = [];
  if (frame >= CUE_CHAIN) activeLines = [7, 8, 9, 10, 11, 12, 13];
  else if (frame >= CUE_SAFE) activeLines = [3, 4];
  else if (frame >= CUE_LEAK) activeLines = [1, 2];
  else if (frame >= CUE_TRAP) activeLines = [1, 2];

  const accent = isChain ? COLORS.cyan : isSafe ? COLORS.emerald : COLORS.crimson;

  return (
    <SceneLayout
      accent={accent}
      badge="04 / ANTI-LEAKAGE & CHAIN"
      title={
        <>
          实战红线：<span style={{ color: COLORS.crimson }}>严防当天泄露</span> +{" "}
          <span style={{ color: COLORS.cyan }}>链式 Pipeline 重构</span>
        </>
      }
      subtitle="历史特征必须先 shift(1) 再 rolling · 用 .assign() / .pipe() 告别面条代码"
    >
      {/* Left Visual: Anti-Leakage + Method Chaining Cards */}
      <div style={{ flex: 0.96, display: "flex", flexDirection: "column", gap: 18, justifyContent: "center" }}>
        {/* Red Card: Leakage */}
        <div
          style={{
            borderRadius: 20,
            padding: "20px 22px",
            background: !isSafe && !isChain ? "rgba(244,63,94,0.14)" : "rgba(244,63,94,0.06)",
            border: `2px solid ${!isSafe && !isChain ? COLORS.crimson : "rgba(244,63,94,0.32)"}`,
            opacity: isSafe || isChain ? 0.55 : 1,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.crimson }}>
            ❌ 错误：rolling(3).mean() 包含当天值
          </div>
          <div style={{ fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 800, color: COLORS.text, padding: "10px 14px", borderRadius: 10, background: "#060b14", border: "1px solid rgba(244,63,94,0.45)" }}>
            [t-2, t-1, <span style={{ color: COLORS.crimson }}>t(当天!)</span>] → 离线虚高、实盘暴雷！
          </div>
        </div>

        {/* Green Card: Safe shift + rolling */}
        <div
          style={{
            borderRadius: 20,
            padding: "20px 22px",
            background: isSafe ? "rgba(52,211,153,0.15)" : COLORS.card,
            border: `2px solid ${isSafe ? COLORS.emerald : isChain ? "rgba(52,211,153,0.45)" : COLORS.cardBorder}`,
            opacity: isSafe || isChain ? 1 : 0.45,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.emerald }}>
            ✅ 红线：shift(1).rolling(3).mean() 仅用历史
          </div>
          <div style={{ fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 800, color: COLORS.text, padding: "10px 14px", borderRadius: 10, background: "#060b14", border: "1px solid rgba(52,211,153,0.45)" }}>
            [t-3, t-2, <span style={{ color: COLORS.emerald }}>t-1</span>] → 预测 t，严格零泄露！
          </div>
        </div>

        {/* Cyan Card: Method Chaining */}
        <div
          style={{
            borderRadius: 20,
            padding: "20px 22px",
            background: isChain ? "rgba(56,189,248,0.15)" : COLORS.card,
            border: `2px solid ${isChain ? COLORS.cyan : COLORS.cardBorder}`,
            opacity: isChain ? 1 : 0.42,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.cyan }}>
            🚀 工业规范：Method Chaining 链式流水线
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 17, color: COLORS.text }}>
            用 <span style={{ fontFamily: MONO_FAMILY, color: COLORS.amber }}>.assign()</span> 造新列 +{" "}
            <span style={{ fontFamily: MONO_FAMILY, color: COLORS.emerald }}>.pipe()</span> 挂自定义函数，拒绝 df1/df2/df3
          </div>
        </div>
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="04_pipeline_refactor.py"
          badge={isChain ? ".assign() + .pipe()" : isSafe ? "shift(1) First" : "Target Leakage!"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.5}
          output={
            isChain
              ? ["feat ready: 998,420 rows × 9 cols | 0 warnings | 0 leakage"]
              : isSafe
              ? ["shift(1) 先行错位，彻底阻断未来信息渗透"]
              : ["⚠️ bad_ma 直接吞入当天 amount，回测指标失真！"]
          }
        />
      </div>
    </SceneLayout>
  );
};
