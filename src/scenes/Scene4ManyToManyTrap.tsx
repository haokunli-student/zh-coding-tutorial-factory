import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { Backdrop } from "../components/Backdrop";
import { CodeWindow } from "../components/CodeWindow";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[3].words;
const CUE_EXPLODE = cueFrame(WORDS, "行数爆炸", 125);
const CUE_CARTESIAN = cueFrame(WORDS, "笛卡尔积", 340);
const CUE_VALIDATE = cueFrame(WORDS, "validate", 620);
const CUE_MANY_TO_ONE = cueFrame(WORDS, "many_to_one", 760);

const CODE_LINES = [
  "# ❌ 隐蔽大坑：左右表同键重复 → 笛卡尔积爆炸！",
  'res = pd.merge(orders, users, on="uid")',
  "# 2 行 × 2 行 = 4 行！十万行表直接内存爆掉、金额翻倍",
  "",
  "# ✅ 根源防爆：强制校验关联基数 (validate)",
  'pd.merge(orders, users, on="uid", validate="one_to_one")',
  'pd.merge(orders, users, on="uid", validate="many_to_one")',
  "# 键意外重复 → 立刻抛出 MergeError 原地拦停！",
];

export const Scene4ManyToManyTrap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const headerY = interpolate(enter, [0, 1], [-18, 0]);

  const showSafe = frame >= CUE_VALIDATE;
  const showManyToOne = frame >= CUE_MANY_TO_ONE;

  let visibleLines = 3;
  if (frame >= CUE_VALIDATE) visibleLines = 6;
  if (frame >= CUE_MANY_TO_ONE) visibleLines = 8;

  let activeLines: number[] = [];
  if (frame >= CUE_MANY_TO_ONE) activeLines = [7, 8];
  else if (frame >= CUE_VALIDATE) activeLines = [5, 6];
  else if (frame >= CUE_CARTESIAN) activeLines = [2, 3];
  else if (frame >= CUE_EXPLODE) activeLines = [1, 2];

  const accent = showSafe ? COLORS.emerald : COLORS.crimson;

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
            常见大坑：<span style={{ color: COLORS.crimson }}>多对多 merge 行数爆炸</span>
          </div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 600, color: COLORS.muted, marginTop: 6 }}>
            用 validate="one_to_one" / "many_to_one" 锁死基数，键重复立刻拦停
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
            background: `${accent}22`,
            border: `1.5px solid ${accent}66`,
            whiteSpace: "nowrap",
          }}
        >
          04 / MERGE GUARDRAIL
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
          gap: 36,
          alignItems: "stretch",
        }}
      >
        {/* Left: Cartesian Explosion vs Validate Guardrail */}
        <div style={{ flex: 0.98, display: "flex", flexDirection: "column", gap: 20, justifyContent: "center" }}>
          {/* Bad Card: Cartesian Product */}
          <div
            style={{
              borderRadius: 20,
              background: showSafe ? "rgba(244,63,94,0.06)" : "rgba(244,63,94,0.13)",
              border: `2px solid ${showSafe ? "rgba(244,63,94,0.32)" : COLORS.crimson}`,
              padding: "22px 24px",
              opacity: showSafe ? 0.55 : 1,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span style={{ fontFamily: FONT_FAMILY, fontSize: 23, fontWeight: 900, color: COLORS.crimson }}>
                ❌ 多对多 merge（笛卡尔积）
              </span>
              <span
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 16,
                  fontWeight: 800,
                  color: COLORS.crimson,
                  padding: "4px 10px",
                  borderRadius: 8,
                  background: "rgba(244,63,94,0.2)",
                }}
              >
                ROW EXPLOSION
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ flex: 1, padding: "12px 14px", borderRadius: 12, background: "#060b14", border: "1px solid rgba(148,163,184,0.25)", fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 800, color: COLORS.text, textAlign: "center" }}>
                左表 id=101<br />
                <span style={{ color: COLORS.amber }}>2 行</span>
              </div>
              <span style={{ color: COLORS.crimson, fontSize: 26, fontWeight: 900 }}>×</span>
              <div style={{ flex: 1, padding: "12px 14px", borderRadius: 12, background: "#060b14", border: "1px solid rgba(148,163,184,0.25)", fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 800, color: COLORS.text, textAlign: "center" }}>
                右表 id=101<br />
                <span style={{ color: COLORS.amber }}>2 行</span>
              </div>
              <span style={{ color: COLORS.crimson, fontSize: 26, fontWeight: 900 }}>→</span>
              <div style={{ flex: 1.15, padding: "12px 14px", borderRadius: 12, background: "rgba(244,63,94,0.2)", border: `1.5px solid ${COLORS.crimson}`, fontFamily: FONT_FAMILY, fontSize: 18, fontWeight: 900, color: COLORS.crimson, textAlign: "center" }}>
                4 行翻倍！<br />
                <span style={{ fontSize: 15, color: COLORS.text }}>10万行直接爆内存</span>
              </div>
            </div>
          </div>

          {/* Good Card 1: one_to_one */}
          <div
            style={{
              borderRadius: 20,
              background: showSafe && !showManyToOne ? "rgba(52,211,153,0.14)" : COLORS.card,
              border: `2px solid ${showSafe && !showManyToOne ? COLORS.emerald : showSafe ? "rgba(52,211,153,0.45)" : COLORS.cardBorder}`,
              padding: "20px 24px",
              opacity: showSafe ? 1 : 0.42,
            }}
          >
            <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.emerald, marginBottom: 10 }}>
              ✅ 防爆 1：两表主键均唯一 → one_to_one
            </div>
            <div
              style={{
                fontFamily: MONO_FAMILY,
                fontSize: 19,
                fontWeight: 800,
                color: COLORS.text,
                padding: "10px 14px",
                borderRadius: 10,
                background: "#060b14",
                border: "1px solid rgba(52,211,153,0.35)",
              }}
            >
              validate=<span style={{ color: COLORS.emerald }}>"one_to_one"</span>  # 1 对 1 强校验
            </div>
          </div>

          {/* Good Card 2: many_to_one */}
          <div
            style={{
              borderRadius: 20,
              background: showManyToOne ? "rgba(56,189,248,0.14)" : COLORS.card,
              border: `2px solid ${showManyToOne ? COLORS.cyan : COLORS.cardBorder}`,
              padding: "20px 24px",
              opacity: showManyToOne ? 1 : 0.42,
            }}
          >
            <div style={{ fontFamily: FONT_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.cyan, marginBottom: 10 }}>
              ✅ 防爆 2：订单表关联用户维表 → many_to_one
            </div>
            <div
              style={{
                fontFamily: MONO_FAMILY,
                fontSize: 19,
                fontWeight: 800,
                color: COLORS.text,
                padding: "10px 14px",
                borderRadius: 10,
                background: "#060b14",
                border: "1px solid rgba(56,189,248,0.35)",
              }}
            >
              validate=<span style={{ color: COLORS.cyan }}>"many_to_one"</span>  # 右表重复即报错
            </div>
          </div>
        </div>

        {/* Right CodeWindow */}
        <div style={{ flex: 1.02, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <CodeWindow
            title="04_merge_validate.py"
            badge={showSafe ? "MergeError Guard" : "Cartesian Trap"}
            badgeColor={accent}
            lines={CODE_LINES}
            visibleLines={visibleLines}
            activeLines={activeLines}
            accentColor={accent}
            fontSize={19}
            lineHeight={1.62}
            output={
              showSafe
                ? ["MergeError: Merge keys are not unique in right dataset", "🛡️ 已在上线前原地拦停，保护核心指标！"]
                : ["len(res) == 4  # ⚠️ 金额被重复计算 2 倍！"]
            }
          />
        </div>
      </div>
    </div>
  );
};
