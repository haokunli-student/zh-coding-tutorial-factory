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
              PANDAS 系列 · 第 04 集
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
            EP.04
          </div>
        </div>

        {/* 3-Line Headline (whiteSpace: nowrap on every row, 21 chars total <= 25) */}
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
            Pandas第4集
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
            <span style={{ color: COLORS.emerald }}>滑窗移位</span>
            <span style={{ color: COLORS.cyan }}>全通</span>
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
            缺失值零踩坑
          </div>
        </div>

        {/* Center Visual Comparison: 3 Windows + ddof / Leakage Guardrail */}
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
            {/* 3 Windows card */}
            <div
              style={{
                borderRadius: 22,
                background: "rgba(56,189,248,0.09)",
                border: `2.5px solid ${COLORS.cyan}`,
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
                  color: COLORS.cyan,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                三类窗口计算
              </div>
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: COLORS.cyan,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                时序指标全覆盖
              </div>
              {[
                { k: "rolling()", v: "固定滑窗" },
                { k: "expanding()", v: "起点累积" },
                { k: "ewm()", v: "近期加权" },
              ].map((r) => (
                <div
                  key={r.k}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px 16px",
                    borderRadius: 12,
                    background: "rgba(56,189,248,0.14)",
                    border: "1.5px solid rgba(56,189,248,0.45)",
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

            {/* Missing value + Leakage guardrail card */}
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
                  fontSize: 28,
                  fontWeight: 900,
                  color: COLORS.emerald,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                缺失值四步流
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
                NaN / NaT 安全清洗
              </div>
              {[
                { k: "检测/删", v: "isna / dropna" },
                { k: "防泄露", v: "ffill(limit)" },
                { k: "平滑补", v: "interpolate" },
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
                    fontSize: 20,
                    fontWeight: 800,
                  }}
                >
                  <span style={{ color: COLORS.amber }}>{r.k}</span>
                  <span style={{ color: COLORS.text }}>{r.v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Pitfall Pill */}
          <div
            style={{
              padding: "18px 24px",
              borderRadius: 16,
              background: "#060b14",
              border: "2px solid rgba(244,63,94,0.45)",
              fontFamily: MONO_FAMILY,
              fontSize: 23,
              fontWeight: 800,
              color: COLORS.text,
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ color: COLORS.amber }}>Pandas std(ddof=1)</span>{" "}
            <span style={{ color: COLORS.muted }}>·</span>{" "}
            <span style={{ color: COLORS.crimson }}>严防 bfill 未来泄露</span>
          </div>
        </div>

        {/* Footer Tags */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 14 }}>
            {["shift / diff", "resample", "rolling / ewm"].map((t) => (
              <div
                key={t}
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 21,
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
