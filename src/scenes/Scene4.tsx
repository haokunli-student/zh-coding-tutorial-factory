import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_DETAIL1 = cueFrame(WORDS, "第一个", 90);
const CUE_DDOF = cueFrame(WORDS, "样本标准差", 340);
const CUE_LEAK = cueFrame(WORDS, "第二个", 540);
const CUE_SAFE = cueFrame(WORDS, "安全铁律", 840);

const CODE_LINES = [
  "# 1. 统计默认行为：自动忽略 NaN，且 std 默认 ddof=1！",
  "s = pd.Series([10, 20, 30, np.nan])",
  "s.mean()               # 20.0 (自动跳过 NaN)",
  "s.std()                # 10.0 (Pandas 默认 ddof=1 无偏样本)",
  "np.nanstd(s)           # 8.16 (NumPy  默认 ddof=0 总体标准差)",
  "",
  "# 2. 时序致命坑：预测建模严禁 bfill() 偷看未来！",
  'df["feat"] = df["price"].bfill()         # ❌ 未来函数数据泄露！',
  'df["feat"] = df["price"].ffill(limit=3)  # ✅ 只用历史，安全铁律',
];

export const Scene4: React.FC = () => {
  const frame = useCurrentFrame();

  const isLeak = frame >= CUE_LEAK;
  const isSafe = frame >= CUE_SAFE;

  let visibleLines = 5;
  if (frame >= CUE_LEAK) visibleLines = 9;

  let activeLines: number[] = [];
  if (frame >= CUE_SAFE) activeLines = [9];
  else if (frame >= CUE_LEAK) activeLines = [7, 8];
  else if (frame >= CUE_DDOF) activeLines = [4, 5];
  else if (frame >= CUE_DETAIL1) activeLines = [1, 2, 3];

  const accent = isSafe ? COLORS.emerald : isLeak ? COLORS.crimson : COLORS.amber;

  return (
    <SceneLayout
      accent={accent}
      badge="04 / DDOF & LEAKAGE"
      title={
        <>
          隐藏细节：<span style={{ color: COLORS.amber }}>ddof=1 差异</span> 与{" "}
          <span style={{ color: COLORS.crimson }}>bfill 未来泄露坑</span>
        </>
      }
      subtitle="Pandas 默认跳过 NaN 且 ddof=1 · 时序预测严禁 bfill 偷看明天数据"
    >
      {/* Left Visual: Two Pitfall Cards */}
      <div style={{ flex: 0.98, display: "flex", flexDirection: "column", gap: 20, justifyContent: "center" }}>
        {/* Card 1: Pandas vs NumPy std ddof */}
        <div
          style={{
            borderRadius: 20,
            padding: "22px 24px",
            background: !isLeak ? "rgba(251,191,36,0.13)" : COLORS.card,
            border: `2px solid ${!isLeak ? COLORS.amber : "rgba(251,191,36,0.35)"}`,
            opacity: isLeak ? 0.55 : 1,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.amber }}>
              ⚠️ 细节 1：忽略 NaN + ddof=1 vs ddof=0
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ padding: "12px 14px", borderRadius: 12, background: "#060b14", border: `1.5px solid ${COLORS.emerald}` }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 900, color: COLORS.emerald }}>
                Pandas .std()
              </div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.text, marginTop: 4 }}>
                ddof=1 → 10.0
              </div>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 15, color: COLORS.muted, marginTop: 2 }}>
                无偏样本标准差 (N-1)
              </div>
            </div>
            <div style={{ padding: "12px 14px", borderRadius: 12, background: "#060b14", border: `1.5px solid ${COLORS.cyan}` }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 900, color: COLORS.cyan }}>
                NumPy np.nanstd()
              </div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.text, marginTop: 4 }}>
                ddof=0 → 8.16
              </div>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 15, color: COLORS.muted, marginTop: 2 }}>
                总体标准差 (N)
              </div>
            </div>
          </div>
        </div>

        {/* Card 2: bfill Leakage vs ffill safe */}
        <div
          style={{
            borderRadius: 20,
            padding: "22px 24px",
            background: isSafe
              ? "rgba(52,211,153,0.13)"
              : isLeak
              ? "rgba(244,63,94,0.14)"
              : COLORS.card,
            border: `2px solid ${
              isSafe ? COLORS.emerald : isLeak ? COLORS.crimson : COLORS.cardBorder
            }`,
            opacity: isLeak ? 1 : 0.45,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: isSafe ? COLORS.emerald : COLORS.crimson }}>
            {isSafe ? "✅ 铁律：时序建模只用 ffill(limit=...)" : "❌ 细节 2：预测场景乱用 bfill() = 未来函数泄露"}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ flex: 1, padding: "10px 12px", borderRadius: 10, background: "#060b14", border: "1px solid rgba(52,211,153,0.45)", fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 800, color: COLORS.emerald, textAlign: "center" }}>
              t-1 (昨日) → ffill
            </div>
            <div style={{ flex: 1, padding: "10px 12px", borderRadius: 10, background: "rgba(251,191,36,0.18)", border: `1.5px solid ${COLORS.amber}`, fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 900, color: COLORS.amber, textAlign: "center" }}>
              t (今日 NaN)
            </div>
            <div style={{ flex: 1, padding: "10px 12px", borderRadius: 10, background: "rgba(244,63,94,0.18)", border: `1.5px solid ${COLORS.crimson}`, fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 800, color: COLORS.crimson, textAlign: "center" }}>
              bfill ← t+1 (泄露!)
            </div>
          </div>
        </div>
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.02, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="04_ddof_and_leakage.py"
          badge={isSafe ? "ffill(limit) Safe" : isLeak ? "Data Leakage!" : "ddof=1 Default"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={19}
          lineHeight={1.58}
          output={
            isSafe
              ? ["OK! 严格使用历史信息，零未来函数泄露"]
              : isLeak
              ? ["⚠️ bfill 把 t+1 价格填入 t，回测虚高、实盘暴雷！"]
              : ["pd.std(ddof=1)=10.0  !=  np.nanstd(ddof=0)=8.16"]
          }
        />
      </div>
    </SceneLayout>
  );
};
