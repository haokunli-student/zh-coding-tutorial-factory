#!/usr/bin/env python3
"""Multi-style 3:4 cover rendering architectures for zh-coding-tutorial-factory.

All styles render a 1080x1440 Remotion Cover3x4.tsx component that:
1. Keeps core title & comparison cards strictly inside the 16:9 centre-crop safe band (y: 420..1015).
2. Uses rich 3:4 top/bottom architectural framing for vertical feeds (WeChat Channels / Xiaohongshu).
3. Enforces `whiteSpace: "nowrap"` on headline rows and zero URLs (passes verify_episode.py).
4. Supports both `cardMode: "contrast"` (trap -> solution) and `cardMode: "dual"` (two core pillars).

Available styles:
  - cyber-terminal  : Dark architectural grid, dual-tone ambient glow, telemetry wave & terminal top bar (default)
  - swiss-editorial : Luxury warm-ivory magazine editorial layout, hairline Swiss grid & high-contrast ink
  - glass-aurora    : Apple Keynote-inspired deep obsidian aurora orbs & translucent frosted-glass cards
  - quant-bloomberg : Institutional quant terminal aesthetic, candlestick backdrop, viewfinder brackets & metric panels
  - neo-blueprint   : Deep Prussian architectural blueprint, dual-scale drafting grid, compass arcs & wireframe callouts
"""

import json
import re


def js(val) -> str:
    return json.dumps(val, ensure_ascii=False)


SERIES_PALETTES = {
    "ml-alpha-": ("#FBBF24", "#22D3EE"),
    "factor-": ("#34D399", "#FBBF24"),
    "math-": ("#FBBF24", "#A78BFA"),
    "pandas-": ("#34D399", "#38BDF8"),
    "numpy-": ("#38BDF8", "#818CF8"),
}

# High-contrast ink palettes tailored for light-paper swiss-editorial style
EDITORIAL_PALETTES = {
    "ml-alpha-": ("#B45309", "#0E7490"),
    "factor-": ("#047857", "#B45309"),
    "math-": ("#9A3412", "#5B21B6"),
    "pandas-": ("#047857", "#0369A1"),
    "numpy-": ("#1D4ED8", "#4338CA"),
}

DEFAULT_STYLE = "cyber-terminal"


def _resolve_tokens(d: dict, style: str) -> dict:
    c = d["cover"]
    ep_id = d.get("episodeId", "")
    palette_map = EDITORIAL_PALETTES if style == "swiss-editorial" else SERIES_PALETTES
    default_acc, default_acc2 = ("#B45309", "#0E7490") if style == "swiss-editorial" else ("#FBBF24", "#38BDF8")
    for prefix, pair in palette_map.items():
        if ep_id.startswith(prefix):
            default_acc, default_acc2 = pair
            break

    accent = c.get("accent", default_acc) if style != "swiss-editorial" else c.get("editorialAccent", default_acc)
    accent2 = c.get("accent2", default_acc2) if style != "swiss-editorial" else c.get("editorialAccent2", default_acc2)
    footer_tags = [t.strip() for t in re.split(r"[·•|]+", c.get("footer", "")) if t.strip()]
    mode = c.get("cardMode", "contrast")

    if mode == "dual":
        left_badge = c.get("leftBadge", "01")
        right_badge = c.get("rightBadge", "02")
        connector = c.get("connector", "+")
        left_kicker = c.get("leftKicker", "01 // CORE")
        right_kicker = c.get("rightKicker", "02 // CORE")
    else:
        left_badge = c.get("leftBadge", "✕")
        right_badge = c.get("rightBadge", "✓")
        connector = c.get("connector", "→")
        left_kicker = c.get("leftKicker", "TRAP // BASELINE")
        right_kicker = c.get("rightKicker", "ALPHA // FIX")

    return {
        "seriesName": d.get("seriesName", "数理基础系列"),
        "seriesLabel": d.get("seriesLabel", f'EP.{d["ep"]}'),
        "ep": str(d["ep"]),
        "accent": accent,
        "accent2": accent2,
        "footerTags": footer_tags,
        "mode": mode,
        "leftBadge": left_badge,
        "rightBadge": right_badge,
        "connector": connector,
        "leftKicker": left_kicker,
        "rightKicker": right_kicker,
        "line1a": c["line1a"],
        "line1b": c["line1b"],
        "line2a": c["line2a"],
        "line2b": c["line2b"],
        "leftFormula": c["leftFormula"],
        "leftDesc": c["leftDesc"],
        "rightFormula": c["rightFormula"],
        "rightDesc": c["rightDesc"],
    }


def _render_cyber_terminal(t: dict) -> str:
    acc, acc2 = t["accent"], t["accent2"]
    if t["mode"] == "dual":
        left_border = f"{acc2}66"
        left_bar = f"linear-gradient(90deg, {acc2}, {acc2}44)"
        left_formula_color = acc2
        left_badge_color, left_badge_bg = acc2, f"{acc2}22"
        right_badge_color, right_badge_bg = acc, f"{acc}22"
    else:
        left_border = "rgba(148,163,184,0.22)"
        left_bar = "linear-gradient(90deg, rgba(248,113,113,0.75), rgba(148,163,184,0.25))"
        left_formula_color = "rgba(226,232,240,0.68)"
        left_badge_color, left_badge_bg = "#F87171", "rgba(248,113,113,0.14)"
        right_badge_color, right_badge_bg = "#34D399", "rgba(52,211,153,0.16)"

    return f'''import React from "react";
import {{ AbsoluteFill }} from "remotion";
import {{ FONT_FAMILY, MONO_FAMILY, useNotoFont }} from "./theme";

const ACCENT = {js(acc)};
const ACCENT2 = {js(acc2)};
const FOOTER_TAGS = {js(t["footerTags"])};

export const Cover3x4: React.FC = () => {{
  useNotoFont();
  return (
    <AbsoluteFill style={{{{ width: 1080, height: 1440, backgroundColor: "#070D1A", fontFamily: FONT_FAMILY, overflow: "hidden" }}}}>
      {{/* Ambient dual-tone glows */}}
      <div style={{{{ position: "absolute", inset: 0, background: `radial-gradient(760px 620px at 82% 24%, ${{ACCENT}}24, transparent 66%), radial-gradient(760px 680px at 18% 82%, ${{ACCENT2}}20, transparent 68%)` }}}} />
      {{/* Architectural grid & telemetry wave */}}
      <svg width="1080" height="1440" viewBox="0 0 1080 1440" style={{{{ position: "absolute", inset: 0, opacity: 0.22 }}}}>
        <defs>
          <pattern id="coverGrid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="1" />
          </pattern>
          <linearGradient id="curveFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={{ACCENT2}} stopOpacity="0.34" />
            <stop offset="100%" stopColor={{ACCENT2}} stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="1080" height="1440" fill="url(#coverGrid)" />
        <path d="M 72 300 C 210 285, 290 210, 420 225 C 540 240, 620 155, 760 170 C 875 182, 945 128, 1008 118 L 1008 350 L 72 350 Z" fill="url(#curveFill)" />
        <path d="M 72 300 C 210 285, 290 210, 420 225 C 540 240, 620 155, 760 170 C 875 182, 945 128, 1008 118" fill="none" stroke={{ACCENT2}} strokeWidth="3.5" />
        <path d="M 72 322 C 230 312, 320 265, 450 272 C 585 280, 680 220, 810 224 C 905 227, 960 185, 1008 175" fill="none" stroke={{ACCENT}} strokeWidth="2.5" strokeDasharray="8 8" />
        <circle cx="760" cy="170" r="7" fill={{ACCENT2}} />
        <circle cx="1008" cy="118" r="8" fill={{ACCENT}} />
      </svg>

      {{/* Top 3:4 terminal header bar */}}
      <div style={{{{ position: "absolute", top: 64, left: 72, right: 72, display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
        <div style={{{{ display: "flex", alignItems: "center", gap: 12 }}}}>
          <span style={{{{ width: 14, height: 14, borderRadius: 999, background: "#FB7185", opacity: 0.85 }}}} />
          <span style={{{{ width: 14, height: 14, borderRadius: 999, background: "#FBBF24", opacity: 0.85 }}}} />
          <span style={{{{ width: 14, height: 14, borderRadius: 999, background: "#34D399", opacity: 0.85 }}}} />
          <span style={{{{ marginLeft: 14, fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, letterSpacing: 3, color: "rgba(226,232,240,0.58)" }}}}>{{{js(t["seriesLabel"])}}}</span>
        </div>
        <div style={{{{ height: 2, width: 160, background: `linear-gradient(90deg, transparent, ${{ACCENT2}}88)` }}}} />
      </div>

      {{/* 16:9 centre-crop safe band (y: 422..1014) */}}
      <div style={{{{ position: "absolute", top: 422, left: 72, right: 72, display: "flex", flexDirection: "column" }}}}>
        <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
          <div style={{{{ display: "flex", alignItems: "center", gap: 16 }}}}>
            <div style={{{{ width: 8, height: 34, borderRadius: 999, background: `linear-gradient(180deg, ${{ACCENT}}, ${{ACCENT2}})`, boxShadow: `0 0 18px ${{ACCENT}}88` }}}} />
            <span style={{{{ fontSize: 32, fontWeight: 900, letterSpacing: 4, color: "rgba(241,245,249,0.88)" }}}}>{{{js(t["seriesName"])}}}</span>
          </div>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 28, fontWeight: 900, color: ACCENT, background: `${{ACCENT}}1a`, border: `2px solid ${{ACCENT}}`, borderRadius: 999, padding: "7px 24px", boxShadow: `0 0 24px ${{ACCENT}}33` }}}}>EP.{{{js(t["ep"])}}}</span>
        </div>

        <div style={{{{ marginTop: 24, fontWeight: 900, lineHeight: 1.14, letterSpacing: 2 }}}}>
          <div style={{{{ fontSize: 118, color: "#FFFFFF", whiteSpace: "nowrap", textShadow: "0 10px 34px rgba(0,0,0,0.55)" }}}}>{{{js(t["line1a"])}}}<span style={{{{ color: ACCENT, textShadow: `0 0 36px ${{ACCENT}}44` }}}}>{{{js(t["line1b"])}}}</span></div>
          <div style={{{{ fontSize: 118, color: "#FFFFFF", whiteSpace: "nowrap", textShadow: "0 10px 34px rgba(0,0,0,0.55)" }}}}>{{{js(t["line2a"])}}}<span style={{{{ color: ACCENT2, textShadow: `0 0 36px ${{ACCENT2}}44` }}}}>{{{js(t["line2b"])}}}</span></div>
        </div>

        <div style={{{{ marginTop: 22, height: 5, width: 220, borderRadius: 999, background: `linear-gradient(90deg, ${{ACCENT}}, ${{ACCENT2}}, transparent)` }}}} />

        <div style={{{{ marginTop: 28, position: "relative", display: "flex", gap: 26 }}}}>
          <div style={{{{ flex: 1, borderRadius: 26, padding: "26px 32px", background: "linear-gradient(155deg, rgba(30,41,59,0.78), rgba(15,23,42,0.88))", border: {js(f"2px solid {left_border}")}, boxShadow: "0 18px 42px rgba(0,0,0,0.45)", position: "relative", overflow: "hidden" }}}}>
            <div style={{{{ position: "absolute", top: 0, left: 0, right: 0, height: 5, background: {js(left_bar)} }}}} />
            <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
              <div style={{{{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: {js(left_formula_color)}, whiteSpace: "nowrap" }}}}>{{{js(t["leftFormula"])}}}</div>
              <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: {js(left_badge_color)}, background: {js(left_badge_bg)}, borderRadius: 999, padding: "4px 12px" }}}}>{{{js(t["leftBadge"])}}}</span>
            </div>
            <div style={{{{ marginTop: 14, fontSize: 33, fontWeight: 800, color: "rgba(203,213,225,0.86)", lineHeight: 1.3 }}}}>{{{js(t["leftDesc"])}}}</div>
          </div>

          <div style={{{{ flex: 1, borderRadius: 26, padding: "26px 32px", background: `linear-gradient(155deg, ${{ACCENT}}24, rgba(15,23,42,0.92))`, border: `2px solid ${{ACCENT}}`, boxShadow: `0 18px 44px ${{ACCENT}}22`, position: "relative", overflow: "hidden" }}}}>
            <div style={{{{ position: "absolute", top: 0, left: 0, right: 0, height: 5, background: `linear-gradient(90deg, ${{ACCENT}}, ${{ACCENT2}})` }}}} />
            <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
              <div style={{{{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: ACCENT, whiteSpace: "nowrap" }}}}>{{{js(t["rightFormula"])}}}</div>
              <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: {js(right_badge_color)}, background: {js(right_badge_bg)}, borderRadius: 999, padding: "4px 12px" }}}}>{{{js(t["rightBadge"])}}}</span>
            </div>
            <div style={{{{ marginTop: 14, fontSize: 33, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.3 }}}}>{{{js(t["rightDesc"])}}}</div>
          </div>

          <div style={{{{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 52, height: 52, borderRadius: 999, background: "#0B1220", border: `2px solid ${{ACCENT}}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 900, color: ACCENT, boxShadow: `0 0 22px ${{ACCENT}}44` }}}}>{{{js(t["connector"])}}}</div>
        </div>
      </div>

      {{/* Bottom 3:4 footer zone */}}
      <div style={{{{ position: "absolute", bottom: 84, left: 72, right: 72, display: "flex", flexDirection: "column", gap: 28 }}}}>
        <div style={{{{ display: "flex", flexWrap: "wrap", gap: 14 }}}}>
          {{FOOTER_TAGS.map((tag: string) => (
            <span key={{tag}} style={{{{ fontSize: 28, fontWeight: 800, color: "rgba(226,232,240,0.88)", background: "rgba(30,41,59,0.72)", border: "1.5px solid rgba(148,163,184,0.24)", borderRadius: 999, padding: "10px 24px", letterSpacing: 1 }}}}>{{tag}}</span>
          ))}}
        </div>
        <div style={{{{ height: 1.5, background: "linear-gradient(90deg, rgba(148,163,184,0.32), transparent)" }}}} />
        <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
          <div style={{{{ display: "flex", alignItems: "center", gap: 12 }}}}>
            <span style={{{{ width: 10, height: 10, borderRadius: 999, background: ACCENT }}}} />
            <span style={{{{ fontSize: 26, fontWeight: 700, color: "rgba(148,163,184,0.78)", letterSpacing: 1 }}}}>代码实战 · 一页速查卡</span>
          </div>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 24, fontWeight: 800, color: "rgba(148,163,184,0.55)", letterSpacing: 2 }}}}>1080P</span>
        </div>
      </div>
    </AbsoluteFill>
  );
}};
'''


def _render_swiss_editorial(t: dict) -> str:
    acc, acc2 = t["accent"], t["accent2"]
    is_dual = t["mode"] == "dual"
    left_strip = acc2 if is_dual else "#DC2626"
    left_badge_color = acc2 if is_dual else "#B91C1C"
    left_badge_bg = f"{acc2}18" if is_dual else "rgba(220,38,38,0.10)"
    right_badge_color = acc if is_dual else "#047857"
    right_badge_bg = f"{acc}1a" if is_dual else "rgba(4,120,87,0.12)"

    return f'''import React from "react";
import {{ AbsoluteFill }} from "remotion";
import {{ FONT_FAMILY, MONO_FAMILY, useNotoFont }} from "./theme";

const ACCENT = {js(acc)};
const ACCENT2 = {js(acc2)};
const FOOTER_TAGS = {js(t["footerTags"])};

export const Cover3x4: React.FC = () => {{
  useNotoFont();
  return (
    <AbsoluteFill style={{{{ width: 1080, height: 1440, backgroundColor: "#F5F2EB", fontFamily: FONT_FAMILY, overflow: "hidden" }}}}>
      {{/* Subtle warm editorial paper gradient & hairline Swiss grid */}}
      <div style={{{{ position: "absolute", inset: 0, background: `radial-gradient(820px 640px at 88% 14%, ${{ACCENT}}14, transparent 62%), radial-gradient(760px 640px at 12% 88%, ${{ACCENT2}}12, transparent 65%)` }}}} />
      <svg width="1080" height="1440" viewBox="0 0 1080 1440" style={{{{ position: "absolute", inset: 0 }}}}>
        <defs>
          <pattern id="swissGrid" width="90" height="90" patternUnits="userSpaceOnUse">
            <path d="M 90 0 L 0 0 0 90" fill="none" stroke="rgba(15,23,42,0.055)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1080" height="1440" fill="url(#swissGrid)" />
        <line x1="72" y1="382" x2="1008" y2="382" stroke="rgba(15,23,42,0.14)" strokeWidth="1.5" />
        <line x1="72" y1="1052" x2="1008" y2="1052" stroke="rgba(15,23,42,0.14)" strokeWidth="1.5" />
      </svg>

      {{/* Giant ghost issue numeral in top-right 3:4 zone */}}
      <div style={{{{ position: "absolute", top: 76, right: 64, fontFamily: MONO_FAMILY, fontSize: 270, fontWeight: 900, lineHeight: 0.9, color: "rgba(15,23,42,0.065)", letterSpacing: -10, userSelect: "none" }}}}>
        {{{js(t["ep"])}}}
      </div>

      {{/* Top 3:4 editorial masthead */}}
      <div style={{{{ position: "absolute", top: 68, left: 72, right: 72, display: "flex", flexDirection: "column", gap: 18 }}}}>
        <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, letterSpacing: 4, color: "#0F172A" }}}}>TECHNICAL MONOGRAPH</span>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, letterSpacing: 2, color: ACCENT }}}}>{{{js(t["seriesLabel"])}}}</span>
        </div>
        <div style={{{{ height: 4, width: "100%", backgroundColor: "#0F172A" }}}} />
        <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}}}>
          <span style={{{{ fontSize: 26, fontWeight: 700, color: "#475569", letterSpacing: 2 }}}}>视觉精讲 · 数学直觉 · 代码实操</span>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, color: "#64748B" }}}}>ISSUE NO.{{{js(t["ep"])}}}</span>
        </div>
      </div>

      {{/* 16:9 centre-crop safe band (y: 422..1014) */}}
      <div style={{{{ position: "absolute", top: 422, left: 72, right: 72, display: "flex", flexDirection: "column" }}}}>
        <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
          <div style={{{{ display: "flex", alignItems: "center", gap: 14 }}}}>
            <div style={{{{ width: 18, height: 18, backgroundColor: ACCENT }}}} />
            <span style={{{{ fontSize: 32, fontWeight: 900, letterSpacing: 4, color: "#0F172A" }}}}>{{{js(t["seriesName"])}}}</span>
          </div>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 900, color: "#F5F2EB", backgroundColor: "#0F172A", padding: "8px 22px", letterSpacing: 2 }}}}>EP.{{{js(t["ep"])}}}</span>
        </div>

        <div style={{{{ marginTop: 22, fontWeight: 900, lineHeight: 1.14, letterSpacing: 2 }}}}>
          <div style={{{{ fontSize: 118, color: "#0F172A", whiteSpace: "nowrap" }}}}>{{{js(t["line1a"])}}}<span style={{{{ color: ACCENT }}}}>{{{js(t["line1b"])}}}</span></div>
          <div style={{{{ fontSize: 118, color: "#0F172A", whiteSpace: "nowrap" }}}}>{{{js(t["line2a"])}}}<span style={{{{ color: ACCENT2 }}}}>{{{js(t["line2b"])}}}</span></div>
        </div>

        <div style={{{{ marginTop: 20, height: 4, width: 180, backgroundColor: ACCENT }}}} />

        <div style={{{{ marginTop: 28, position: "relative", display: "flex", gap: 24 }}}}>
          <div style={{{{ flex: 1, padding: "26px 30px", backgroundColor: "#EBE6DC", border: "2px solid rgba(15,23,42,0.18)", borderLeft: {js(f"7px solid {left_strip}")}, position: "relative" }}}}>
            <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
              <div style={{{{ fontFamily: MONO_FAMILY, fontSize: 36, fontWeight: 900, color: "#334155", whiteSpace: "nowrap" }}}}>{{{js(t["leftFormula"])}}}</div>
              <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 900, color: {js(left_badge_color)}, backgroundColor: {js(left_badge_bg)}, padding: "4px 12px" }}}}>{{{js(t["leftBadge"])}}}</span>
            </div>
            <div style={{{{ marginTop: 14, fontSize: 32, fontWeight: 800, color: "#334155", lineHeight: 1.3 }}}}>{{{js(t["leftDesc"])}}}</div>
          </div>

          <div style={{{{ flex: 1, padding: "26px 30px", backgroundColor: "#FFFFFF", border: "2px solid #0F172A", borderLeft: `7px solid ${{ACCENT}}`, boxShadow: "10px 10px 0px rgba(15,23,42,0.09)", position: "relative" }}}}>
            <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
              <div style={{{{ fontFamily: MONO_FAMILY, fontSize: 36, fontWeight: 900, color: ACCENT, whiteSpace: "nowrap" }}}}>{{{js(t["rightFormula"])}}}</div>
              <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 900, color: {js(right_badge_color)}, backgroundColor: {js(right_badge_bg)}, padding: "4px 12px" }}}}>{{{js(t["rightBadge"])}}}</span>
            </div>
            <div style={{{{ marginTop: 14, fontSize: 32, fontWeight: 900, color: "#0F172A", lineHeight: 1.3 }}}}>{{{js(t["rightDesc"])}}}</div>
          </div>

          <div style={{{{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 48, height: 48, backgroundColor: "#0F172A", color: "#F5F2EB", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO_FAMILY, fontSize: 24, fontWeight: 900 }}}}>{{{js(t["connector"])}}}</div>
        </div>
      </div>

      {{/* Bottom 3:4 editorial colophon */}}
      <div style={{{{ position: "absolute", bottom: 84, left: 72, right: 72, display: "flex", flexDirection: "column", gap: 26 }}}}>
        <div style={{{{ display: "flex", flexWrap: "wrap", gap: 14 }}}}>
          {{FOOTER_TAGS.map((tag: string) => (
            <span key={{tag}} style={{{{ fontSize: 27, fontWeight: 800, color: "#0F172A", backgroundColor: "#FFFFFF", border: "2px solid rgba(15,23,42,0.28)", padding: "9px 22px", letterSpacing: 1 }}}}>{{tag}}</span>
          ))}}
        </div>
        <div style={{{{ height: 2, backgroundColor: "#0F172A" }}}} />
        <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
          <span style={{{{ fontSize: 26, fontWeight: 800, color: "#334155", letterSpacing: 1 }}}}>附完整 PYTHON 代码与速查卡</span>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 24, fontWeight: 900, color: "#0F172A", letterSpacing: 2 }}}}>HD · 1080P</span>
        </div>
      </div>
    </AbsoluteFill>
  );
}};
'''


def _render_glass_aurora(t: dict) -> str:
    acc, acc2 = t["accent"], t["accent2"]
    is_dual = t["mode"] == "dual"
    left_badge_color = acc2 if is_dual else "#FDA4AF"
    left_badge_bg = f"{acc2}24" if is_dual else "rgba(251,113,133,0.18)"
    right_badge_color = acc if is_dual else "#6EE7B7"
    right_badge_bg = f"{acc}24" if is_dual else "rgba(52,211,153,0.20)"

    return f'''import React from "react";
import {{ AbsoluteFill }} from "remotion";
import {{ FONT_FAMILY, MONO_FAMILY, useNotoFont }} from "./theme";

const ACCENT = {js(acc)};
const ACCENT2 = {js(acc2)};
const FOOTER_TAGS = {js(t["footerTags"])};

export const Cover3x4: React.FC = () => {{
  useNotoFont();
  return (
    <AbsoluteFill style={{{{ width: 1080, height: 1440, backgroundColor: "#040712", fontFamily: FONT_FAMILY, overflow: "hidden" }}}}>
      {{/* Layered Keynote-style aurora mesh */}}
      <div style={{{{ position: "absolute", inset: 0, background: `radial-gradient(680px 580px at 84% 18%, ${{ACCENT}}38, transparent 62%), radial-gradient(760px 640px at 14% 44%, ${{ACCENT2}}2e, transparent 66%), radial-gradient(700px 600px at 78% 88%, ${{ACCENT2}}26, transparent 64%)` }}}} />
      {{/* Subtle orbital prism rings in top 3:4 zone */}}
      <svg width="1080" height="1440" viewBox="0 0 1080 1440" style={{{{ position: "absolute", inset: 0, opacity: 0.28 }}}}>
        <circle cx="840" cy="210" r="240" fill="none" stroke={{ACCENT}} strokeWidth="1.5" strokeOpacity="0.45" />
        <circle cx="840" cy="210" r="165" fill="none" stroke={{ACCENT2}} strokeWidth="1.5" strokeDasharray="6 10" strokeOpacity="0.65" />
        <circle cx="220" cy="1260" r="210" fill="none" stroke={{ACCENT2}} strokeWidth="1.5" strokeOpacity="0.35" />
        <line x1="72" y1="360" x2="1008" y2="360" stroke="rgba(255,255,255,0.10)" strokeWidth="1" />
      </svg>

      {{/* Top 3:4 frosted pill bar */}}
      <div style={{{{ position: "absolute", top: 72, left: 72, right: 72, display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
        <div style={{{{ display: "inline-flex", alignItems: "center", gap: 14, padding: "12px 26px", borderRadius: 999, background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.16)" }}}}>
          <span style={{{{ width: 10, height: 10, borderRadius: 999, background: ACCENT2, boxShadow: `0 0 14px ${{ACCENT2}}` }}}} />
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, letterSpacing: 3, color: "rgba(248,250,252,0.84)" }}}}>{{{js(t["seriesLabel"])}}}</span>
        </div>
        <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 700, letterSpacing: 3, color: "rgba(226,232,240,0.48)" }}}}>STUDIO EDITION</span>
      </div>

      {{/* 16:9 centre-crop safe band (y: 422..1014) */}}
      <div style={{{{ position: "absolute", top: 422, left: 72, right: 72, display: "flex", flexDirection: "column" }}}}>
        <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
          <span style={{{{ fontSize: 32, fontWeight: 800, letterSpacing: 5, color: "rgba(241,245,249,0.82)" }}}}>{{{js(t["seriesName"])}}}</span>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 28, fontWeight: 900, color: "#FFFFFF", background: `linear-gradient(135deg, ${{ACCENT}}44, ${{ACCENT2}}33)`, border: "1.5px solid rgba(255,255,255,0.34)", borderRadius: 999, padding: "8px 26px", boxShadow: `0 8px 30px ${{ACCENT}}33` }}}}>EP.{{{js(t["ep"])}}}</span>
        </div>

        <div style={{{{ marginTop: 24, fontWeight: 900, lineHeight: 1.14, letterSpacing: 2 }}}}>
          <div style={{{{ fontSize: 118, color: "#FFFFFF", whiteSpace: "nowrap", textShadow: "0 14px 40px rgba(0,0,0,0.55)" }}}}>{{{js(t["line1a"])}}}<span style={{{{ color: ACCENT, textShadow: `0 0 42px ${{ACCENT}}66` }}}}>{{{js(t["line1b"])}}}</span></div>
          <div style={{{{ fontSize: 118, color: "#FFFFFF", whiteSpace: "nowrap", textShadow: "0 14px 40px rgba(0,0,0,0.55)" }}}}>{{{js(t["line2a"])}}}<span style={{{{ color: ACCENT2, textShadow: `0 0 42px ${{ACCENT2}}66` }}}}>{{{js(t["line2b"])}}}</span></div>
        </div>

        <div style={{{{ marginTop: 26, position: "relative", display: "flex", gap: 26 }}}}>
          <div style={{{{ flex: 1, borderRadius: 30, padding: "28px 34px", background: "linear-gradient(160deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))", border: "1.5px solid rgba(255,255,255,0.18)", boxShadow: "0 24px 56px rgba(0,0,0,0.45)", position: "relative", overflow: "hidden" }}}}>
            <div style={{{{ position: "absolute", top: 0, left: 24, right: 24, height: 2, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)" }}}} />
            <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
              <div style={{{{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: "rgba(241,245,249,0.78)", whiteSpace: "nowrap" }}}}>{{{js(t["leftFormula"])}}}</div>
              <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: {js(left_badge_color)}, background: {js(left_badge_bg)}, borderRadius: 999, padding: "4px 12px" }}}}>{{{js(t["leftBadge"])}}}</span>
            </div>
            <div style={{{{ marginTop: 14, fontSize: 33, fontWeight: 700, color: "rgba(226,232,240,0.84)", lineHeight: 1.3 }}}}>{{{js(t["leftDesc"])}}}</div>
          </div>

          <div style={{{{ flex: 1, borderRadius: 30, padding: "28px 34px", background: `linear-gradient(155deg, ${{ACCENT}}2c, rgba(255,255,255,0.05))`, border: `1.5px solid ${{ACCENT}}99`, boxShadow: `0 24px 60px ${{ACCENT}}2a`, position: "relative", overflow: "hidden" }}}}>
            <div style={{{{ position: "absolute", top: 0, left: 24, right: 24, height: 2, background: `linear-gradient(90deg, transparent, ${{ACCENT}}, transparent)` }}}} />
            <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
              <div style={{{{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: ACCENT, whiteSpace: "nowrap" }}}}>{{{js(t["rightFormula"])}}}</div>
              <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: {js(right_badge_color)}, background: {js(right_badge_bg)}, borderRadius: 999, padding: "4px 12px" }}}}>{{{js(t["rightBadge"])}}}</span>
            </div>
            <div style={{{{ marginTop: 14, fontSize: 33, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.3 }}}}>{{{js(t["rightDesc"])}}}</div>
          </div>

          <div style={{{{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 54, height: 54, borderRadius: 999, background: "rgba(10,14,28,0.92)", border: "1.5px solid rgba(255,255,255,0.34)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 900, color: "#FFFFFF", boxShadow: `0 0 28px ${{ACCENT2}}55` }}}}>{{{js(t["connector"])}}}</div>
        </div>
      </div>

      {{/* Bottom 3:4 frosted footer */}}
      <div style={{{{ position: "absolute", bottom: 84, left: 72, right: 72, display: "flex", flexDirection: "column", gap: 26 }}}}>
        <div style={{{{ display: "flex", flexWrap: "wrap", gap: 14 }}}}>
          {{FOOTER_TAGS.map((tag: string) => (
            <span key={{tag}} style={{{{ fontSize: 28, fontWeight: 800, color: "#F8FAFC", background: "rgba(255,255,255,0.07)", border: "1.5px solid rgba(255,255,255,0.18)", borderRadius: 999, padding: "10px 26px", letterSpacing: 1 }}}}>{{tag}}</span>
          ))}}
        </div>
        <div style={{{{ height: 1, background: "linear-gradient(90deg, rgba(255,255,255,0.28), transparent)" }}}} />
        <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
          <span style={{{{ fontSize: 26, fontWeight: 700, color: "rgba(226,232,240,0.72)", letterSpacing: 1.5 }}}}>代码精讲 · 一页速查卡</span>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 23, fontWeight: 800, color: ACCENT2, letterSpacing: 2 }}}}>1080P · 30FPS</span>
        </div>
      </div>
    </AbsoluteFill>
  );
}};
'''


def _render_quant_bloomberg(t: dict) -> str:
    acc, acc2 = t["accent"], t["accent2"]
    is_dual = t["mode"] == "dual"
    left_kicker_color = acc2 if is_dual else "#F87171"

    return f'''import React from "react";
import {{ AbsoluteFill }} from "remotion";
import {{ FONT_FAMILY, MONO_FAMILY, useNotoFont }} from "./theme";

const ACCENT = {js(acc)};
const ACCENT2 = {js(acc2)};
const FOOTER_TAGS = {js(t["footerTags"])};

export const Cover3x4: React.FC = () => {{
  useNotoFont();
  return (
    <AbsoluteFill style={{{{ width: 1080, height: 1440, backgroundColor: "#0A0D12", fontFamily: FONT_FAMILY, overflow: "hidden" }}}}>
      {{/* Subtle ambient data glow */}}
      <div style={{{{ position: "absolute", inset: 0, background: `radial-gradient(640px 520px at 84% 20%, ${{ACCENT}}1c, transparent 64%), radial-gradient(680px 520px at 14% 84%, ${{ACCENT2}}16, transparent 66%)` }}}} />
      {{/* Dot matrix + institutional candlestick silhouette + corner viewfinder brackets */}}
      <svg width="1080" height="1440" viewBox="0 0 1080 1440" style={{{{ position: "absolute", inset: 0 }}}}>
        <defs>
          <pattern id="dotGrid" width="36" height="36" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="rgba(148,163,184,0.18)" />
          </pattern>
        </defs>
        <rect width="1080" height="1440" fill="url(#dotGrid)" />
        {{/* Top candlestick / distribution bars */}}
        <g opacity="0.28">
          <rect x="110" y="255" width="22" height="75" fill="#475569" />
          <rect x="165" y="230" width="22" height="100" fill="#475569" />
          <rect x="220" y="245" width="22" height="85" fill="#475569" />
          <rect x="275" y="205" width="22" height="125" fill={{ACCENT2}} />
          <rect x="330" y="220" width="22" height="110" fill="#475569" />
          <rect x="385" y="185" width="22" height="145" fill={{ACCENT2}} />
          <rect x="440" y="198" width="22" height="132" fill="#475569" />
          <rect x="495" y="165" width="22" height="165" fill={{ACCENT}} />
          <rect x="550" y="178" width="22" height="152" fill={{ACCENT2}} />
          <rect x="605" y="148" width="22" height="182" fill={{ACCENT}} />
          <rect x="660" y="162" width="22" height="168" fill={{ACCENT2}} />
          <rect x="715" y="132" width="22" height="198" fill={{ACCENT}} />
          <rect x="770" y="145" width="22" height="185" fill={{ACCENT2}} />
          <rect x="825" y="118" width="22" height="212" fill={{ACCENT}} />
          <rect x="880" y="130" width="22" height="200" fill={{ACCENT2}} />
          <rect x="935" y="102" width="22" height="228" fill={{ACCENT}} />
        </g>
        {{/* Corner viewfinder brackets */}}
        <path d="M 48 92 L 48 48 L 92 48 M 988 48 L 1032 48 L 1032 92 M 48 1348 L 48 1392 L 92 1392 M 988 1392 L 1032 1392 L 1032 1348" fill="none" stroke={{ACCENT}} strokeWidth="2.5" strokeOpacity="0.55" />
      </svg>

      {{/* Top 3:4 terminal status bar */}}
      <div style={{{{ position: "absolute", top: 68, left: 72, right: 72, display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1.5px solid rgba(148,163,184,0.22)", paddingBottom: 18 }}}}>
        <div style={{{{ display: "flex", alignItems: "center", gap: 12 }}}}>
          <span style={{{{ width: 10, height: 10, backgroundColor: "#34D399" }}}} />
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, letterSpacing: 2.5, color: "#E2E8F0" }}}}>QUANT BRIEF // {{{js(t["seriesLabel"])}}}</span>
        </div>
        <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 800, color: ACCENT, letterSpacing: 2 }}}}>VERIFIED CODE</span>
      </div>

      {{/* 16:9 centre-crop safe band (y: 422..1014) */}}
      <div style={{{{ position: "absolute", top: 422, left: 72, right: 72, display: "flex", flexDirection: "column" }}}}>
        <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 30, fontWeight: 900, letterSpacing: 3, color: ACCENT2 }}}}>[ {{{js(t["seriesName"])}}} ]</span>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 28, fontWeight: 900, color: "#0A0D12", backgroundColor: ACCENT, padding: "6px 22px", letterSpacing: 2 }}}}>EP.{{{js(t["ep"])}}}</span>
        </div>

        <div style={{{{ marginTop: 22, paddingLeft: 24, borderLeft: `8px solid ${{ACCENT}}`, fontWeight: 900, lineHeight: 1.14, letterSpacing: 2 }}}}>
          <div style={{{{ fontSize: 114, color: "#FFFFFF", whiteSpace: "nowrap" }}}}>{{{js(t["line1a"])}}}<span style={{{{ color: ACCENT }}}}>{{{js(t["line1b"])}}}</span></div>
          <div style={{{{ fontSize: 114, color: "#FFFFFF", whiteSpace: "nowrap" }}}}>{{{js(t["line2a"])}}}<span style={{{{ color: ACCENT2 }}}}>{{{js(t["line2b"])}}}</span></div>
        </div>

        {{/* Institutional metric-split panels */}}
        <div style={{{{ marginTop: 32, position: "relative", display: "flex", gap: 22 }}}}>
          <div style={{{{ flex: 1, backgroundColor: "#11161F", border: "1.5px solid rgba(148,163,184,0.26)", display: "flex", flexDirection: "column" }}}}>
            <div style={{{{ padding: "10px 24px", backgroundColor: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(148,163,184,0.20)", display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
              <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 19, fontWeight: 900, color: {js(left_kicker_color)}, letterSpacing: 2 }}}}>{{{js(t["leftKicker"])}}}</span>
              <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 900, color: {js(left_kicker_color)} }}}}>{{{js(t["leftBadge"])}}}</span>
            </div>
            <div style={{{{ padding: "20px 24px 24px" }}}}>
              <div style={{{{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: "rgba(226,232,240,0.78)", whiteSpace: "nowrap" }}}}>{{{js(t["leftFormula"])}}}</div>
              <div style={{{{ marginTop: 12, fontSize: 32, fontWeight: 800, color: "rgba(148,163,184,0.92)", lineHeight: 1.3 }}}}>{{{js(t["leftDesc"])}}}</div>
            </div>
          </div>

          <div style={{{{ flex: 1, backgroundColor: "#111824", border: `2px solid ${{ACCENT}}`, display: "flex", flexDirection: "column", boxShadow: `0 18px 44px ${{ACCENT}}1f` }}}}>
            <div style={{{{ padding: "10px 24px", backgroundColor: `${{ACCENT}}1e`, borderBottom: `1px solid ${{ACCENT}}66`, display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
              <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 19, fontWeight: 900, color: ACCENT, letterSpacing: 2 }}}}>{{{js(t["rightKicker"])}}}</span>
              <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 900, color: "#34D399" }}}}>{{{js(t["rightBadge"])}}}</span>
            </div>
            <div style={{{{ padding: "20px 24px 24px" }}}}>
              <div style={{{{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: ACCENT, whiteSpace: "nowrap" }}}}>{{{js(t["rightFormula"])}}}</div>
              <div style={{{{ marginTop: 12, fontSize: 32, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.3 }}}}>{{{js(t["rightDesc"])}}}</div>
            </div>
          </div>

          <div style={{{{ position: "absolute", left: "50%", top: "56%", transform: "translate(-50%, -50%)", width: 46, height: 46, backgroundColor: "#0A0D12", border: `2px solid ${{ACCENT}}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO_FAMILY, fontSize: 24, fontWeight: 900, color: ACCENT }}}}>{{{js(t["connector"])}}}</div>
        </div>
      </div>

      {{/* Bottom 3:4 ticker footer */}}
      <div style={{{{ position: "absolute", bottom: 84, left: 72, right: 72, display: "flex", flexDirection: "column", gap: 24 }}}}>
        <div style={{{{ display: "flex", flexWrap: "wrap", gap: 12 }}}}>
          {{FOOTER_TAGS.map((tag: string) => (
            <span key={{tag}} style={{{{ fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 800, color: "#E2E8F0", backgroundColor: "#11161F", border: "1.5px solid rgba(148,163,184,0.28)", padding: "9px 20px", letterSpacing: 1 }}}}># {{tag}}</span>
          ))}}
        </div>
        <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1.5px solid rgba(148,163,184,0.24)", paddingTop: 18 }}}}>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 23, fontWeight: 800, color: "rgba(148,163,184,0.75)", letterSpacing: 1.5 }}}}>PYTHON + CHEAT SHEET</span>
          <div style={{{{ display: "flex", alignItems: "center", gap: 6 }}}}>
            <span style={{{{ width: 8, height: 14, backgroundColor: ACCENT2, opacity: 0.45 }}}} />
            <span style={{{{ width: 8, height: 20, backgroundColor: ACCENT2, opacity: 0.72 }}}} />
            <span style={{{{ width: 8, height: 26, backgroundColor: ACCENT }}}} />
            <span style={{{{ marginLeft: 10, fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: ACCENT }}}}>1080P</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}};
'''


def _render_neo_blueprint(t: dict) -> str:
    acc, acc2 = t["accent"], t["accent2"]
    is_dual = t["mode"] == "dual"
    left_badge_color = acc2 if is_dual else "#FDA4AF"

    return f'''import React from "react";
import {{ AbsoluteFill }} from "remotion";
import {{ FONT_FAMILY, MONO_FAMILY, useNotoFont }} from "./theme";

const ACCENT = {js(acc)};
const ACCENT2 = {js(acc2)};
const FOOTER_TAGS = {js(t["footerTags"])};

export const Cover3x4: React.FC = () => {{
  useNotoFont();
  return (
    <AbsoluteFill style={{{{ width: 1080, height: 1440, backgroundColor: "#071A30", fontFamily: FONT_FAMILY, overflow: "hidden" }}}}>
      {{/* Subtle blueprint vignette */}}
      <div style={{{{ position: "absolute", inset: 0, background: `radial-gradient(880px 720px at 50% 48%, rgba(56,189,248,0.14), transparent 72%)` }}}} />
      {{/* Dual-scale drafting grid + compass geometry in top 3:4 zone */}}
      <svg width="1080" height="1440" viewBox="0 0 1080 1440" style={{{{ position: "absolute", inset: 0 }}}}>
        <defs>
          <pattern id="bpMinor" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(125,211,252,0.08)" strokeWidth="1" />
          </pattern>
          <pattern id="bpMajor" width="120" height="120" patternUnits="userSpaceOnUse">
            <rect width="120" height="120" fill="url(#bpMinor)" />
            <path d="M 120 0 L 0 0 0 120" fill="none" stroke="rgba(125,211,252,0.18)" strokeWidth="1.2" />
          </pattern>
        </defs>
        <rect width="1080" height="1440" fill="url(#bpMajor)" />
        {{/* Outer drafting border */}}
        <rect x="44" y="44" width="992" height="1352" fill="none" stroke="rgba(125,211,252,0.35)" strokeWidth="1.5" />
        {{/* Compass arcs & coordinate axes */}}
        <g opacity="0.34" stroke="#7DD3FC" fill="none">
          <circle cx="820" cy="220" r="140" strokeWidth="1.5" strokeDasharray="6 6" />
          <circle cx="820" cy="220" r="88" strokeWidth="1.5" />
          <line x1="640" y1="220" x2="990" y2="220" strokeWidth="1.2" />
          <line x1="820" y1="70" x2="820" y2="365" strokeWidth="1.2" />
          <path d="M 110 315 L 470 155" stroke={{ACCENT}} strokeWidth="2.2" />
          <circle cx="110" cy="315" r="5" fill={{ACCENT}} />
          <circle cx="470" cy="155" r="5" fill={{ACCENT}} />
        </g>
      </svg>

      {{/* Top 3:4 schematic header */}}
      <div style={{{{ position: "absolute", top: 72, left: 76, right: 76, display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
        <div style={{{{ display: "flex", alignItems: "center", gap: 14 }}}}>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 21, fontWeight: 900, color: "#071A30", backgroundColor: "#7DD3FC", padding: "5px 14px", letterSpacing: 2 }}}}>BLUEPRINT</span>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, color: "rgba(224,242,254,0.78)", letterSpacing: 2.5 }}}}>{{{js(t["seriesLabel"])}}}</span>
        </div>
        <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 800, color: "rgba(125,211,252,0.72)", letterSpacing: 2 }}}}>SCALE 1:1</span>
      </div>

      {{/* 16:9 centre-crop safe band (y: 422..1014) */}}
      <div style={{{{ position: "absolute", top: 422, left: 76, right: 76, display: "flex", flexDirection: "column" }}}}>
        <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
          <span style={{{{ fontSize: 32, fontWeight: 900, letterSpacing: 4, color: "#BAE6FD" }}}}>{{{js(t["seriesName"])}}}</span>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 27, fontWeight: 900, color: ACCENT, border: `2px dashed ${{ACCENT}}`, padding: "6px 22px", letterSpacing: 2 }}}}>FIG.{{{js(t["ep"])}}}</span>
        </div>

        <div style={{{{ marginTop: 22, fontWeight: 900, lineHeight: 1.14, letterSpacing: 2 }}}}>
          <div style={{{{ fontSize: 118, color: "#FFFFFF", whiteSpace: "nowrap" }}}}>{{{js(t["line1a"])}}}<span style={{{{ color: ACCENT }}}}>{{{js(t["line1b"])}}}</span></div>
          <div style={{{{ fontSize: 118, color: "#FFFFFF", whiteSpace: "nowrap" }}}}>{{{js(t["line2a"])}}}<span style={{{{ color: "#7DD3FC" }}}}>{{{js(t["line2b"])}}}</span></div>
        </div>

        <div style={{{{ marginTop: 20, display: "flex", alignItems: "center", gap: 12 }}}}>
          <div style={{{{ height: 2, flex: 1, backgroundColor: "rgba(125,211,252,0.4)" }}}} />
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 800, color: "rgba(125,211,252,0.75)", letterSpacing: 2 }}}}>SPECIFICATION</span>
          <div style={{{{ height: 2, width: 80, backgroundColor: ACCENT }}}} />
        </div>

        <div style={{{{ marginTop: 26, position: "relative", display: "flex", gap: 26 }}}}>
          <div style={{{{ flex: 1, padding: "24px 30px", backgroundColor: "rgba(7,26,48,0.82)", border: "2px dashed rgba(125,211,252,0.45)", position: "relative" }}}}>
            <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
              <div style={{{{ fontFamily: MONO_FAMILY, fontSize: 37, fontWeight: 900, color: "#BAE6FD", whiteSpace: "nowrap" }}}}>{{{js(t["leftFormula"])}}}</div>
              <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 21, fontWeight: 900, color: {js(left_badge_color)} }}}}>[ {{{js(t["leftBadge"])}}} ]</span>
            </div>
            <div style={{{{ marginTop: 14, fontSize: 32, fontWeight: 800, color: "rgba(224,242,254,0.82)", lineHeight: 1.3 }}}}>{{{js(t["leftDesc"])}}}</div>
          </div>

          <div style={{{{ flex: 1, padding: "24px 30px", backgroundColor: "rgba(12,42,74,0.88)", border: `2.5px solid ${{ACCENT}}`, boxShadow: `0 0 32px ${{ACCENT}}26`, position: "relative" }}}}>
            <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center" }}}}>
              <div style={{{{ fontFamily: MONO_FAMILY, fontSize: 37, fontWeight: 900, color: ACCENT, whiteSpace: "nowrap" }}}}>{{{js(t["rightFormula"])}}}</div>
              <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 21, fontWeight: 900, color: "#34D399" }}}}>[ {{{js(t["rightBadge"])}}} ]</span>
            </div>
            <div style={{{{ marginTop: 14, fontSize: 32, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.3 }}}}>{{{js(t["rightDesc"])}}}</div>
          </div>

          <div style={{{{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 50, height: 50, backgroundColor: "#071A30", border: "2px solid #7DD3FC", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 900, color: ACCENT }}}}>{{{js(t["connector"])}}}</div>
        </div>
      </div>

      {{/* Bottom 3:4 blueprint title block */}}
      <div style={{{{ position: "absolute", bottom: 76, left: 76, right: 76, display: "flex", flexDirection: "column", gap: 22 }}}}>
        <div style={{{{ display: "flex", flexWrap: "wrap", gap: 12 }}}}>
          {{FOOTER_TAGS.map((tag: string) => (
            <span key={{tag}} style={{{{ fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 800, color: "#E0F2FE", backgroundColor: "rgba(12,42,74,0.72)", border: "1.5px solid rgba(125,211,252,0.42)", padding: "8px 20px", letterSpacing: 1 }}}}>{{tag}}</span>
          ))}}
        </div>
        <div style={{{{ display: "flex", justifyContent: "space-between", alignItems: "center", border: "1.5px solid rgba(125,211,252,0.35)", padding: "14px 22px", backgroundColor: "rgba(7,26,48,0.76)" }}}}>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, color: "#BAE6FD", letterSpacing: 1.5 }}}}>DWG // 代码架构 · 速查蓝图</span>
          <span style={{{{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: ACCENT, letterSpacing: 2 }}}}>REV 2.0 · 1080P</span>
        </div>
      </div>
    </AbsoluteFill>
  );
}};
'''


COVER_STYLES = {
    "cyber-terminal": _render_cyber_terminal,
    "swiss-editorial": _render_swiss_editorial,
    "glass-aurora": _render_glass_aurora,
    "quant-bloomberg": _render_quant_bloomberg,
    "neo-blueprint": _render_neo_blueprint,
}


def list_styles() -> list[str]:
    return list(COVER_STYLES.keys())


def render_cover_tsx(spec: dict, style_override: str | None = None) -> str:
    """Render Cover3x4.tsx source code for a given episode spec and style name."""
    style = (style_override or spec.get("cover", {}).get("style") or DEFAULT_STYLE).strip().lower()
    if style not in COVER_STYLES:
        raise ValueError(f"Unknown cover style {style!r}; expected one of {list_styles()}")
    tokens = _resolve_tokens(spec, style)
    return COVER_STYLES[style](tokens)
