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
              PANDAS 系列 · 第 06 集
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
            EP.06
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
            Pandas第6集
          </div>
          <div
            style={{
              fontSize: 84,
              fontWeight: 900,
              lineHeight: 1.1,
              whiteSpace: "nowrap",
              letterSpacing: -1,
            }}
          >
            <span style={{ color: COLORS.emerald }}>量化回测</span>
            <span style={{ color: COLORS.cyan }}>实战</span>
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
            净值回撤全通
          </div>
        </div>

        {/* Center Visual Comparison: Look-ahead Fake Backtest vs Real Backtest */}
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
            {/* Fake Backtest */}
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
                  fontFamily: FONT_FAMILY,
                  fontSize: 28,
                  fontWeight: 900,
                  color: COLORS.crimson,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                ✕ 虚假回测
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
                年化 80% 实盘暴雷
              </div>
              {[
                { k: "信号", v: "signal * ret" },
                { k: "大坑", v: "未来函数偷吃" },
                { k: "成本", v: "忽略换手费率" },
              ].map((r) => (
                <div
                  key={r.k}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: "rgba(244,63,94,0.14)",
                    border: "1.5px solid rgba(244,63,94,0.45)",
                    fontFamily: MONO_FAMILY,
                    fontSize: 19,
                    fontWeight: 800,
                  }}
                >
                  <span style={{ color: COLORS.amber }}>{r.k}</span>
                  <span style={{ color: COLORS.crimson }}>{r.v}</span>
                </div>
              ))}
            </div>

            {/* Real Backtest */}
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
                  fontFamily: FONT_FAMILY,
                  fontSize: 28,
                  fontWeight: 900,
                  color: COLORS.emerald,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                ✓ 真实回测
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
                零泄露 · 扣换手费
              </div>
              {[
                { k: "信号", v: "signal.shift(1)" },
                { k: "净值", v: "cumprod() 连乘" },
                { k: "风控", v: "最大回撤 + 夏普" },
              ].map((r) => (
                <div
                  key={r.k}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: "rgba(52,211,153,0.18)",
                    border: "1.5px solid rgba(52,211,153,0.5)",
                    fontFamily: MONO_FAMILY,
                    fontSize: 19,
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
              border: "2px solid rgba(251,191,36,0.45)",
              fontFamily: MONO_FAMILY,
              fontSize: 22,
              fontWeight: 800,
              color: COLORS.text,
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ color: COLORS.cyan }}>pivot().corr()</span>{" "}
            <span style={{ color: COLORS.amber }}>·</span>{" "}
            <span style={{ color: COLORS.emerald }}>expanding().max()</span>{" "}
            <span style={{ color: COLORS.amber }}>·</span>{" "}
            <span style={{ color: COLORS.violet }}>diff().abs() 扣费</span>
          </div>
        </div>

        {/* Footer Tags */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", gap: 14 }}>
            {["相关性矩阵", "双维信号", "防未来函数"].map((t) => (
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
            四步模板 · 直接套用
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
