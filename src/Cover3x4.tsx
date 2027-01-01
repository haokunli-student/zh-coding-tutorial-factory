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
          <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: 4, color: "rgba(255,255,255,0.62)" }}>量化ML系列</span>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 30, fontWeight: 800, color: ACCENT, border: `2px solid ${ACCENT}`, borderRadius: 999, padding: "8px 24px" }}>EP.04</span>
        </div>
        <div style={{ marginTop: 34, fontWeight: 900, lineHeight: 1.18, letterSpacing: 2 }}>
          <div style={{ fontSize: 124, color: "#FFFFFF", whiteSpace: "nowrap" }}>扣费<span style={{ color: ACCENT }}>打穿</span></div>
          <div style={{ fontSize: 124, color: "#FFFFFF", whiteSpace: "nowrap" }}>因果<span style={{ color: ACCENT }}>平滑</span></div>
        </div>
        <div style={{ marginTop: 44, display: "flex", gap: 28 }}>
          <div style={{ flex: 1, borderRadius: 28, padding: "30px 36px", background: "rgba(255,255,255,0.05)", border: "2px solid rgba(255,255,255,0.16)" }}>
            <div style={{ fontFamily: MONO_FAMILY, fontSize: 42, fontWeight: 800, color: "rgba(255,255,255,0.55)", whiteSpace: "nowrap" }}>0 → 20 bps</div>
            <div style={{ marginTop: 18, fontSize: 36, fontWeight: 800, color: "rgba(255,255,255,0.78)" }}>高换手净收益转负</div>
          </div>
          <div style={{ flex: 1, borderRadius: 28, padding: "30px 36px", background: "rgba(251,191,36,0.10)", border: `2px solid ${ACCENT}` }}>
            <div style={{ fontFamily: MONO_FAMILY, fontSize: 42, fontWeight: 800, color: ACCENT, whiteSpace: "nowrap" }}>因果 EMA</div>
            <div style={{ marginTop: 18, fontSize: 36, fontWeight: 800, color: "#FFFFFF" }}>换手成本前沿寻优</div>
          </div>
        </div>
        <div style={{ marginTop: "auto", fontSize: 34, fontWeight: 700, color: "rgba(255,255,255,0.55)", letterSpacing: 1 }}>单边换手率 · bps 成本 · 系列收官</div>
      </div>
    </AbsoluteFill>
  );
};
