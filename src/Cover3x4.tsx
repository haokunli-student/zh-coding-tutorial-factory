import React from "react";
import { AbsoluteFill } from "remotion";
import { Backdrop } from "./components/Backdrop";
import { COLORS, FONT_FAMILY, MONO_FAMILY, useNotoFont } from "./theme";

export const Cover3x4: React.FC = () => {
  useNotoFont();

  return (
    <AbsoluteFill
      style={{
        width: 1080,
        height: 1440,
        backgroundColor: COLORS.bg,
        fontFamily: FONT_FAMILY,
        overflow: "hidden",
      }}
    >
      <Backdrop accent={COLORS.cyan} />

      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "78px 66px 74px 66px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Top Badge */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 26px",
              borderRadius: 999,
              background: "rgba(56,189,248,0.14)",
              border: "2px solid rgba(56,189,248,0.48)",
            }}
          >
            <span
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: COLORS.emerald,
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontFamily: FONT_FAMILY,
                fontSize: 28,
                fontWeight: 900,
                color: COLORS.cyan,
                letterSpacing: 1,
                whiteSpace: "nowrap",
              }}
            >
              PANDAS 系列 · 第 02 集
            </span>
          </div>
          <div
            style={{
              fontFamily: MONO_FAMILY,
              fontSize: 24,
              fontWeight: 900,
              color: COLORS.amber,
              padding: "10px 20px",
              borderRadius: 12,
              background: "rgba(251,191,36,0.14)",
              border: "1.5px solid rgba(251,191,36,0.45)",
              whiteSpace: "nowrap",
            }}
          >
            EP.02
          </div>
        </div>

        {/* 3-Line Headline (whiteSpace: nowrap on every row, 23 chars total <= 25) */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 10 }}>
          <div
            style={{
              fontSize: 84,
              fontWeight: 900,
              color: COLORS.text,
              lineHeight: 1.08,
              whiteSpace: "nowrap",
              letterSpacing: -1,
            }}
          >
            Pandas第2集
          </div>
          <div
            style={{
              fontSize: 82,
              fontWeight: 900,
              lineHeight: 1.1,
              whiteSpace: "nowrap",
              letterSpacing: -1,
            }}
          >
            <span style={{ color: COLORS.cyan }}>merge</span>
            <span style={{ color: COLORS.crimson }}>防爆坑</span>
          </div>
          <div
            style={{
              fontSize: 84,
              fontWeight: 900,
              color: COLORS.amber,
              lineHeight: 1.08,
              whiteSpace: "nowrap",
              letterSpacing: -1,
            }}
          >
            对齐重塑全通
          </div>
        </div>

        {/* Center Visual Comparison: Many-to-Many Explosion vs validate Guardrail */}
        <div
          style={{
            borderRadius: 30,
            background: "rgba(11,17,32,0.92)",
            border: "2px solid rgba(148,163,184,0.28)",
            padding: "34px 36px",
            display: "flex",
            flexDirection: "column",
            gap: 24,
            boxShadow: "0 24px 64px rgba(0,0,0,0.6)",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
            {/* Bad: Many-to-Many */}
            <div
              style={{
                borderRadius: 22,
                background: "rgba(244,63,94,0.09)",
                border: `2.5px solid ${COLORS.crimson}`,
                padding: "22px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 28,
                  fontWeight: 900,
                  color: COLORS.crimson,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                pd.merge(A, B)
              </div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: COLORS.crimson,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                ✕ 多对多笛卡尔积爆炸
              </div>
              {[
                { k: "id=101", v: "2 行 × 2 行" },
                { k: "结果行数", v: "→ 4 行 (翻倍!)" },
                { k: "10万行表", v: "内存瞬间爆掉" },
              ].map((r) => (
                <div
                  key={r.k}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px 16px",
                    borderRadius: 12,
                    background: "rgba(244,63,94,0.14)",
                    border: "1.5px solid rgba(244,63,94,0.45)",
                    fontFamily: MONO_FAMILY,
                    fontSize: 21,
                    fontWeight: 800,
                  }}
                >
                  <span style={{ color: COLORS.amber }}>{r.k}</span>
                  <span style={{ color: COLORS.crimson }}>{r.v}</span>
                </div>
              ))}
            </div>

            {/* Good: validate guardrail */}
            <div
              style={{
                borderRadius: 22,
                background: "rgba(52,211,153,0.1)",
                border: `2.5px solid ${COLORS.emerald}`,
                padding: "22px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 26,
                  fontWeight: 900,
                  color: COLORS.emerald,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                validate="many_to_one"
              </div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: COLORS.emerald,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                ✓ 键重复原地拦停
              </div>
              {[
                { k: "1对1", v: "one_to_one" },
                { k: "多对1", v: "many_to_one" },
                { k: "异常", v: "MergeError" },
              ].map((r) => (
                <div
                  key={r.k}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px 16px",
                    borderRadius: 12,
                    background: "rgba(52,211,153,0.18)",
                    border: "1.5px solid rgba(52,211,153,0.5)",
                    fontFamily: MONO_FAMILY,
                    fontSize: 21,
                    fontWeight: 800,
                  }}
                >
                  <span style={{ color: COLORS.amber }}>{r.k}</span>
                  <span style={{ color: COLORS.text }}>{r.v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Summary Pill */}
          <div
            style={{
              padding: "18px 24px",
              borderRadius: 16,
              background: "#060b14",
              border: "2px solid rgba(251,191,36,0.4)",
              fontFamily: MONO_FAMILY,
              fontSize: 23,
              fontWeight: 800,
              color: COLORS.text,
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ color: COLORS.cyan }}>add(fill_value=0)</span>{" "}
            <span style={{ color: COLORS.amber }}>·</span>{" "}
            <span style={{ color: COLORS.emerald }}>merge / concat</span>{" "}
            <span style={{ color: COLORS.amber }}>·</span>{" "}
            <span style={{ color: COLORS.violet }}>pivot_table / melt</span>
          </div>
        </div>

        {/* Footer Tags */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 14 }}>
            {["索引自动对齐", "SQL风格合并", "长宽表互转"].map((t) => (
              <div
                key={t}
                style={{
                  fontFamily: FONT_FAMILY,
                  fontSize: 22,
                  fontWeight: 800,
                  color: COLORS.cyan,
                  padding: "10px 18px",
                  borderRadius: 12,
                  background: "rgba(56,189,248,0.1)",
                  border: "1.5px solid rgba(56,189,248,0.32)",
                  whiteSpace: "nowrap",
                }}
              >
                {t}
              </div>
            ))}
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 24,
              fontWeight: 800,
              color: COLORS.muted,
              whiteSpace: "nowrap",
            }}
          >
            收藏对照 · 不踩坑
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
