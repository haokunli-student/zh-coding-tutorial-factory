import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT_FAMILY, MONO_FAMILY, useNotoFont } from "./theme";

const ACCENT = "#34D399";
const ACCENT2 = "#FBBF24";
const FOOTER_TAGS = ["t-2 滞后", "滚动隔离窗", "漂移换手率"];

export const Cover3x4: React.FC = () => {
  useNotoFont();
  return (
    <AbsoluteFill style={{ width: 1080, height: 1440, backgroundColor: "#070D1A", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* Ambient dual-tone glows */}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(760px 620px at 82% 24%, ${ACCENT}24, transparent 66%), radial-gradient(760px 680px at 18% 82%, ${ACCENT2}20, transparent 68%)` }} />
      {/* Subtle architectural grid & decorative telemetry wave */}
      <svg width="1080" height="1440" viewBox="0 0 1080 1440" style={{ position: "absolute", inset: 0, opacity: 0.22 }}>
        <defs>
          <pattern id="coverGrid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
          </pattern>
          <linearGradient id="curveFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={ACCENT2} stopOpacity="0.34" />
            <stop offset="100%" stopColor={ACCENT2} stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="1080" height="1440" fill="url(#coverGrid)" />
        {/* Top 3:4 decorative telemetry wave (cropped cleanly in 16:9) */}
        <path d="M 72 300 C 210 285, 290 210, 420 225 C 540 240, 620 155, 760 170 C 875 182, 945 128, 1008 118 L 1008 350 L 72 350 Z" fill="url(#curveFill)" />
        <path d="M 72 300 C 210 285, 290 210, 420 225 C 540 240, 620 155, 760 170 C 875 182, 945 128, 1008 118" fill="none" stroke={ACCENT2} strokeWidth="3.5" />
        <path d="M 72 322 C 230 312, 320 265, 450 272 C 585 280, 680 220, 810 224 C 905 227, 960 185, 1008 175" fill="none" stroke={ACCENT} strokeWidth="2.5" strokeDasharray="8 8" />
        <circle cx="760" cy="170" r="7" fill={ACCENT2} />
        <circle cx="1008" cy="118" r="8" fill={ACCENT} />
      </svg>

      {/* Top 3:4 header bar (visible on vertical feeds, safely outside 16:9 band) */}
      <div style={{ position: "absolute", top: 64, left: 72, right: 72, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 14, height: 14, borderRadius: 999, background: "#FB7185", opacity: 0.85 }} />
          <span style={{ width: 14, height: 14, borderRadius: 999, background: "#FBBF24", opacity: 0.85 }} />
          <span style={{ width: 14, height: 14, borderRadius: 999, background: "#34D399", opacity: 0.85 }} />
          <span style={{ marginLeft: 14, fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, letterSpacing: 3, color: "rgba(226,232,240,0.58)" }}>MULTI-FACTOR · EP.03</span>
        </div>
        <div style={{ height: 2, width: 160, background: `linear-gradient(90deg, transparent, ${ACCENT2}88)` }} />
      </div>

      {/* 16:9 centre-crop safe band (y: 422..1014, h: ~592) */}
      <div style={{ position: "absolute", top: 422, left: 72, right: 72, display: "flex", flexDirection: "column" }}>
        {/* Series badge row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 8, height: 34, borderRadius: 999, background: `linear-gradient(180deg, ${ACCENT}, ${ACCENT2})`, boxShadow: `0 0 18px ${ACCENT}88` }} />
            <span style={{ fontSize: 32, fontWeight: 900, letterSpacing: 4, color: "rgba(241,245,249,0.88)" }}>多因子模型系列</span>
          </div>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 28, fontWeight: 900, color: ACCENT, background: `${ACCENT}1a`, border: `2px solid ${ACCENT}`, borderRadius: 999, padding: "7px 24px", boxShadow: `0 0 24px ${ACCENT}33` }}>EP.03</span>
        </div>

        {/* Two-line punchy hook title */}
        <div style={{ marginTop: 24, fontWeight: 900, lineHeight: 1.14, letterSpacing: 2 }}>
          <div style={{ fontSize: 118, color: "#FFFFFF", whiteSpace: "nowrap", textShadow: "0 10px 34px rgba(0,0,0,0.55)" }}>算准<span style={{ color: ACCENT, textShadow: `0 0 36px ${ACCENT}44` }}>摩擦</span></div>
          <div style={{ fontSize: 118, color: "#FFFFFF", whiteSpace: "nowrap", textShadow: "0 10px 34px rgba(0,0,0,0.55)" }}>堵死<span style={{ color: ACCENT2, textShadow: `0 0 36px ${ACCENT2}44` }}>偷看</span></div>
        </div>

        {/* Accent divider */}
        <div style={{ marginTop: 22, height: 5, width: 220, borderRadius: 999, background: `linear-gradient(90deg, ${ACCENT}, ${ACCENT2}, transparent)` }} />

        {/* Dual / Contrast cards with center connector */}
        <div style={{ marginTop: 28, position: "relative", display: "flex", gap: 26 }}>
          <div style={{ flex: 1, borderRadius: 26, padding: "26px 32px", background: "linear-gradient(155deg, rgba(30,41,59,0.78), rgba(15,23,42,0.88))", border: "2px solid rgba(148,163,184,0.22)", boxShadow: "0 18px 42px rgba(0,0,0,0.45)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 5, background: "linear-gradient(90deg, rgba(248,113,113,0.75), rgba(148,163,184,0.25))" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: "rgba(226,232,240,0.68)", whiteSpace: "nowrap" }}>|w_t − w_{"{t-1}"}|</div>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: "#F87171", background: "rgba(248,113,113,0.14)", borderRadius: 999, padding: "4px 12px" }}>✕</span>
            </div>
            <div style={{ marginTop: 14, fontSize: 33, fontWeight: 800, color: "rgba(203,213,225,0.86)", lineHeight: 1.3 }}>忽略漂移算错成本</div>
          </div>

          <div style={{ flex: 1, borderRadius: 26, padding: "26px 32px", background: `linear-gradient(155deg, ${ACCENT}24, rgba(15,23,42,0.92))`, border: `2px solid ${ACCENT}`, boxShadow: `0 18px 44px ${ACCENT}22`, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 5, background: `linear-gradient(90deg, ${ACCENT}, ${ACCENT2})` }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: ACCENT, whiteSpace: "nowrap" }}>|w_t − w_{"{t⁻}"}|</div>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: "#34D399", background: "rgba(52,211,153,0.16)", borderRadius: 999, padding: "4px 12px" }}>✓</span>
            </div>
            <div style={{ marginTop: 14, fontSize: 33, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.3 }}>t-2 滞后+漂移核算</div>
          </div>

          {/* Center connector badge */}
          <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 52, height: 52, borderRadius: 999, background: "#0B1220", border: `2px solid ${ACCENT}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 900, color: ACCENT, boxShadow: `0 0 22px ${ACCENT}44` }}>→</div>
        </div>
      </div>

      {/* Bottom 3:4 footer zone (keyword pills + subtle bar, safely outside 16:9 band) */}
      <div style={{ position: "absolute", bottom: 84, left: 72, right: 72, display: "flex", flexDirection: "column", gap: 28 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {FOOTER_TAGS.map((tag: string) => (
            <span key={tag} style={{ fontSize: 28, fontWeight: 800, color: "rgba(226,232,240,0.88)", background: "rgba(30,41,59,0.72)", border: "1.5px solid rgba(148,163,184,0.24)", borderRadius: 999, padding: "10px 24px", letterSpacing: 1 }}>{tag}</span>
          ))}
        </div>
        <div style={{ height: 1.5, background: "linear-gradient(90deg, rgba(148,163,184,0.32), transparent)" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 10, height: 10, borderRadius: 999, background: ACCENT }} />
            <span style={{ fontSize: 26, fontWeight: 700, color: "rgba(148,163,184,0.78)", letterSpacing: 1 }}>代码实战 · 一页速查卡</span>
          </div>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 24, fontWeight: 800, color: "rgba(148,163,184,0.55)", letterSpacing: 2 }}>1080P</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
