import React from "react";
import { AbsoluteFill } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FAMILY, useNotoFont } from "./theme";

const ACCENT = "#FBBF24";
export const Cover3x4: React.FC = () => {
  useNotoFont();
  return (
    <AbsoluteFill style={{ width: 1080, height: 1440, backgroundColor: "#0B1220", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(900px 700px at 50% 38%, rgba(251,191,36,0.10), transparent 65%)" }} />
      <div style={{ position: "absolute", inset: 0, padding: "430px 72px 84px", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: 4, color: "rgba(255,255,255,0.62)" }}>数理基础系列</span>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 30, fontWeight: 800, color: ACCENT, border: `2px solid ${ACCENT}`, borderRadius: 999, padding: "8px 24px" }}>EP.05</span>
        </div>
        <div style={{ marginTop: 34, fontWeight: 900, lineHeight: 1.18, letterSpacing: 2 }}>
          <div style={{ fontSize: 124, color: "#FFFFFF", whiteSpace: "nowrap" }}>阳性≠<span style={{ color: ACCENT }}>患病</span></div>
          <div style={{ fontSize: 124, color: "#FFFFFF", whiteSpace: "nowrap" }}>模拟跑出<span style={{ color: ACCENT }}>直觉</span></div>
        </div>
        <div style={{ marginTop: 44, display: "flex", gap: 28 }}>
          <div style={{ flex: 1, borderRadius: 28, padding: "30px 36px", background: "rgba(255,255,255,0.05)", border: "2px solid rgba(255,255,255,0.16)" }}>
            <div style={{ fontFamily: MONO_FAMILY, fontSize: 42, fontWeight: 800, color: "rgba(255,255,255,0.55)", whiteSpace: "nowrap" }}>P 1%→16.7%</div>
            <div style={{ marginTop: 18, fontSize: 36, fontWeight: 800, color: "rgba(255,255,255,0.78)" }}>先验决定后验</div>
          </div>
          <div style={{ flex: 1, borderRadius: 28, padding: "30px 36px", background: "rgba(251,191,36,0.10)", border: `2px solid ${ACCENT}` }}>
            <div style={{ fontFamily: MONO_FAMILY, fontSize: 42, fontWeight: 800, color: ACCENT, whiteSpace: "nowrap" }}>SE=σ/√n</div>
            <div style={{ marginTop: 18, fontSize: 36, fontWeight: 800, color: "#FFFFFF" }}>均值越抽越稳</div>
          </div>
        </div>
        <div style={{ marginTop: "auto", fontSize: 34, fontWeight: 700, color: "rgba(255,255,255,0.55)", letterSpacing: 1 }}>模拟抽样 · CLT · 贝叶斯 · 特征分解</div>
      </div>
    </AbsoluteFill>
  );
};
