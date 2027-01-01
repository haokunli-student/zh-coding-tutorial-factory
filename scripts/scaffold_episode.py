#!/usr/bin/env python3
"""Episode scaffold: topic spec JSON -> episode.config.json + Scene1-6.tsx + Cover3x4.tsx.

Workflow: evaluate topic first (docs/workflow-evaluation.md), extend this
scaffold if needed and push it, then generate the episode with it.
Usage:
  python3 scripts/scaffold_episode.py templates/math-ep04.spec.json [--out DIR] [--dry-run]
  python3 scripts/scaffold_episode.py <spec.json> --evaluate   # score only, write nothing
  python3 scripts/scaffold_episode.py --list-styles           # list available cover styles
Spec schema: see docs/workflow-evaluation.md and templates/math-ep04.spec.json.
"""
import argparse, json, sys, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
ACCENTS = ["COLORS.cyan","COLORS.violet","COLORS.emerald","COLORS.amber"]
def js(s): return json.dumps(s, ensure_ascii=False)

SCENE_TPL = '''import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[__I__].words;
__CUES__

const CARDS = [
__CARDS__
];

const CARD_LINES: number[][] = __CARDLINES__;

const CODE_LINES = [
__CODE__
];

export const Scene__N__: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  // Pick the most recently triggered cue by timestamp (safe even if cues are non-monotonic)
  let activeIdx = 0;
  let bestCue = -1;
  cueArr.forEach((c, idx) => {
    if (frame >= c && c >= bestCue) {
      bestCue = c;
      activeIdx = idx;
    }
  });
  const activeLines = CARD_LINES[activeIdx] || [__NLINES__];
  // Reveal code monotonically up to the furthest triggered card's block
  const maxShownLine = cueArr.reduce((mx, c, idx) => {
    if (frame >= c || idx === activeIdx) {
      const seg = CARD_LINES[idx] || [];
      const end = seg.length > 0 ? seg[seg.length - 1] : 0;
      return Math.max(mx, end);
    }
    return mx;
  }, activeLines[activeLines.length - 1] || __NLINES__);
  const visibleLines = Math.min(__NLINES__, Math.max(1, maxShownLine));
  const accent = __ACCENT__;
  return (
    <SceneLayout
      accent={accent}
      badge=__BADGE__
      title={<>{__TITLEA__}<span style={{ color: COLORS.amber }}>{__TITLEB__}</span>{" "}<span style={{ color: COLORS.emerald }}>{__TITLEC__}</span></>}
      subtitle=__SUBTITLE__
    >
      <div style={{ flex: 0.96, borderRadius: 22, background: COLORS.card, border: `1.5px solid ${COLORS.cardBorder}`, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 14, boxShadow: "0 18px 48px rgba(0,0,0,0.45)" }}>
        {CARDS.map((card, idx) => {
          const cur = idx === activeIdx;
          const on = cur || frame >= cueArr[idx];
          return (
            <div key={card.title} style={{ flex: 1, borderRadius: 16, padding: "14px 20px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 5, background: cur ? `${accent}1f` : "rgba(30,41,59,0.6)", border: `1.5px solid ${cur ? accent : "rgba(148,163,184,0.18)"}`, opacity: on ? 1 : 0.42 }}>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 19, fontWeight: 900, color: cur ? accent : COLORS.muted }}>{card.title}</div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 23, fontWeight: 900, color: COLORS.text }}>{card.formula}</div>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 17, fontWeight: 700, color: COLORS.muted }}>{card.desc}</div>
            </div>
          );
        })}
      </div>
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title=__CODETITLE__
          badge=__CODEBADGE__
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.55}
          output={[__OUTPUT__]}
        />
      </div>
    </SceneLayout>
  );
};
'''

def resolve_card_lines(sc):
    """Map each knowledge card to 1-based code line numbers.

    Uses explicit `cardLines` in spec if provided (each item is either [start, end]
    inclusive range or an explicit list of line numbers), otherwise evenly partitions
    non-import code lines across all cards so every card highlights a distinct block.
    """
    code = sc["code"]
    n_lines = len(code)
    n_cards = len(sc["cards"])
    raw = sc.get("cardLines")
    if raw is not None:
        if len(raw) != n_cards:
            raise ValueError(f"Scene {sc.get('id')}: cardLines length {len(raw)} != cards length {n_cards}")
        out = []
        for seg in raw:
            if isinstance(seg, int):
                lines = [seg]
            elif len(seg) == 2 and seg[0] <= seg[1]:
                lines = list(range(int(seg[0]), int(seg[1]) + 1))
            else:
                lines = [int(x) for x in seg]
            lines = [x for x in lines if 1 <= x <= n_lines]
            if not lines:
                raise ValueError(f"Scene {sc.get('id')}: invalid cardLines entry {seg} for {n_lines} code lines")
            out.append(lines)
        return out

    # Auto-partition fallback: skip leading import statements if enough body lines remain
    start = 1
    while start <= n_lines and re.match(r"^\s*(import |from \S+ import )", code[start - 1]):
        start += 1
    if n_lines - start + 1 < n_cards:
        start = 1
    body_len = n_lines - start + 1
    out = []
    for idx in range(n_cards):
        s = start + (idx * body_len) // n_cards
        e = start + ((idx + 1) * body_len) // n_cards - 1
        if e < s:
            e = s
        out.append(list(range(s, min(e, n_lines) + 1)))
    return out

def scene_tsx(i, sc):
    cards = ",\n".join(f'  {{ title: {js(c[0])}, formula: {js(c[1])}, desc: {js(c[2])} }}' for c in sc["cards"])
    cues = "\n".join(f'const CUE_{j} = cueFrame(WORDS, {js(c)}, {150+j*220});' for j,c in enumerate(sc["cues"]))
    code = ",\n".join("  "+js(l) for l in sc["code"])
    card_lines = resolve_card_lines(sc)
    out = SCENE_TPL
    for k,v in [("__I__",str(i)),("__N__",str(i+1)),("__CUES__",cues),("__CARDS__",cards),
                ("__CARDLINES__",json.dumps(card_lines)),
                ("__CODE__",code),("__NLINES__",str(len(sc["code"]))),("__ACCENT__",ACCENTS[i]),
                ("__BADGE__",js(sc["badge"])),("__TITLEA__",js(sc["titleA"])),("__TITLEB__",js(sc["titleB"])),
                ("__TITLEC__",js(sc["titleC"])),("__SUBTITLE__",js(sc["subtitle"])),
                ("__CODETITLE__",js(sc["codeTitle"])),("__CODEBADGE__",js(sc["codeBadge"])),
                ("__OUTPUT__",js(sc["output"]))]:
        out = out.replace(k,v)
    return out

SCENE5_TPL = '''import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[4].words;
const CARDS = [
__CARDS__
];

export const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <SceneLayout accent={COLORS.amber} badge="CHEAT SHEET" title=__TITLE__ subtitle=__SUB__ contentTop={218} contentBottom={212}>
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 22 }}>
        {CARDS.map((card, i) => {
          const active = frame >= card.cue;
          const nextCue = i < CARDS.length - 1 ? CARDS[i + 1].cue : 9999;
          const isCurrent = active && frame < nextCue;
          const pop = spring({ frame: Math.max(0, frame - card.cue), fps, config: { damping: 16, stiffness: 180 } });
          const scale = active ? interpolate(pop, [0, 1], [0.96, 1.0]) : 0.98;
          return (
            <div key={card.num} style={{ borderRadius: 22, background: COLORS.card, border: `2px solid ${isCurrent ? card.color : COLORS.cardBorder}`, padding: "26px 30px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 10, opacity: active ? 1 : 0.45, transform: `scale(${scale})` }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 900, color: card.color }}>{card.num}</div>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 30, fontWeight: 900, color: COLORS.text }}>{card.title}</div>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 19, fontWeight: 800, color: COLORS.amber }}>{card.code}</div>
              <div style={{ fontFamily: FONT_FAMILY, fontSize: 19, fontWeight: 700, color: COLORS.muted, lineHeight: 1.45 }}>{card.desc}</div>
            </div>
          );
        })}
      </div>
    </SceneLayout>
  );
};
'''

def scene5_tsx(sc):
    cards = ",\n".join(
        f'  {{ num: "0{j+1}", title: {js(c[0])}, code: {js(c[1])}, desc: {js(c[2])}, cue: cueFrame(WORDS, {js(sc["cues"][j])}, {70+j*220}), color: {ACCENTS[j]} }}'
        for j,c in enumerate(sc["cheat"]))
    return SCENE5_TPL.replace("__CARDS__",cards).replace("__TITLE__",js(sc["cheatTitle"])).replace("__SUB__",js(sc["cheatSub"]))

SCENE6_TPL = '''import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { Backdrop } from "../components/Backdrop";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const CUE_NEXT = cueFrame(SCENES_AUDIO[5].words, "下一集", 270);

export const Scene6: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const teaserOn = frame >= CUE_NEXT;
  const teaserPop = spring({ frame: Math.max(0, frame - CUE_NEXT), fps, config: { damping: 15, stiffness: 170 } });
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Backdrop accent={COLORS.emerald} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingBottom: 140, gap: 32, opacity: enter, transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)` }}>
        <div style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, color: COLORS.emerald, padding: "8px 22px", borderRadius: 999, background: "rgba(52,211,153,0.14)", border: `1.5px solid ${COLORS.emerald}66`, letterSpacing: 1.5 }}>
          __SERIESLABEL__ · EP.__EP__ COMPLETED
        </div>
        <div style={{ fontFamily: FONT_FAMILY, fontSize: 54, fontWeight: 900, color: COLORS.text, textAlign: "center", lineHeight: 1.25, maxWidth: 1400 }}>
          __OUTRO__
        </div>
        <div style={{ opacity: teaserOn ? 1 : 0, transform: `scale(${interpolate(teaserPop, [0, 1], [0.94, 1])})`, borderRadius: 22, background: COLORS.card, border: `2px solid ${COLORS.cyan}`, padding: "26px 44px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <div style={{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 900, color: COLORS.cyan }}>NEXT EPISODE</div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 36, fontWeight: 900, color: COLORS.text }}>__NEXT__</div>
          <div style={{ fontFamily: FONT_FAMILY, fontSize: 21, fontWeight: 700, color: COLORS.muted }}>__NEXTDESC__</div>
        </div>
      </div>
    </div>
  );
};
'''

SERIES_PALETTES = {
    "ml-alpha-": ("#FBBF24", "#22D3EE"),
    "factor-": ("#34D399", "#FBBF24"),
    "math-": ("#FBBF24", "#A78BFA"),
    "pandas-": ("#34D399", "#38BDF8"),
    "numpy-": ("#38BDF8", "#818CF8"),
}

# High-contrast ink palettes dedicated to light editorial covers (WCAG AAA on warm ivory)
SWISS_PALETTES = {
    "ml-alpha-": ("#D9381E", "#1D4ED8"),
    "factor-": ("#047857", "#B45309"),
    "math-": ("#1D4ED8", "#6D28D9"),
    "pandas-": ("#047857", "#0369A1"),
    "numpy-": ("#1E40AF", "#4338CA"),
}

# Style 1: cyber-telemetry (Dark Tech + Dual-Tone Glow + SVG Telemetry Wave)
COVER_TPL_CYBER = '''import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT_FAMILY, MONO_FAMILY, useNotoFont } from "./theme";

const ACCENT = "__ACCENT__";
const ACCENT2 = "__ACCENT2__";
const FOOTER_TAGS = __FOOTERTAGS__;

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
        <path d="M 72 300 C 210 285, 290 210, 420 225 C 540 240, 620 155, 760 170 C 875 182, 945 128, 1008 118 L 1008 350 L 72 350 Z" fill="url(#curveFill)" />
        <path d="M 72 300 C 210 285, 290 210, 420 225 C 540 240, 620 155, 760 170 C 875 182, 945 128, 1008 118" fill="none" stroke={ACCENT2} strokeWidth="3.5" />
        <path d="M 72 322 C 230 312, 320 265, 450 272 C 585 280, 680 220, 810 224 C 905 227, 960 185, 1008 175" fill="none" stroke={ACCENT} strokeWidth="2.5" strokeDasharray="8 8" />
        <circle cx="760" cy="170" r="7" fill={ACCENT2} />
        <circle cx="1008" cy="118" r="8" fill={ACCENT} />
      </svg>

      {/* Top 3:4 header bar (outside 16:9 safe band) */}
      <div style={{ position: "absolute", top: 64, left: 72, right: 72, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 14, height: 14, borderRadius: 999, background: "#FB7185", opacity: 0.85 }} />
          <span style={{ width: 14, height: 14, borderRadius: 999, background: "#FBBF24", opacity: 0.85 }} />
          <span style={{ width: 14, height: 14, borderRadius: 999, background: "#34D399", opacity: 0.85 }} />
          <span style={{ marginLeft: 14, fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, letterSpacing: 3, color: "rgba(226,232,240,0.58)" }}>__SERIESLABEL__</span>
        </div>
        <div style={{ height: 2, width: 160, background: `linear-gradient(90deg, transparent, ${ACCENT2}88)` }} />
      </div>

      {/* 16:9 centre-crop safe band (y: 422..1014) */}
      <div style={{ position: "absolute", top: 422, left: 72, right: 72, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 8, height: 34, borderRadius: 999, background: `linear-gradient(180deg, ${ACCENT}, ${ACCENT2})`, boxShadow: `0 0 18px ${ACCENT}88` }} />
            <span style={{ fontSize: 32, fontWeight: 900, letterSpacing: 4, color: "rgba(241,245,249,0.88)" }}>__SERIESNAME__</span>
          </div>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 28, fontWeight: 900, color: ACCENT, background: `${ACCENT}1a`, border: `2px solid ${ACCENT}`, borderRadius: 999, padding: "7px 24px", boxShadow: `0 0 24px ${ACCENT}33` }}>EP.__EP__</span>
        </div>

        <div style={{ marginTop: 24, fontWeight: 900, lineHeight: 1.14, letterSpacing: 2 }}>
          <div style={{ fontSize: 118, color: "#FFFFFF", whiteSpace: "nowrap", textShadow: "0 10px 34px rgba(0,0,0,0.55)" }}>__LINE1A__<span style={{ color: ACCENT, textShadow: `0 0 36px ${ACCENT}44` }}>__LINE1B__</span></div>
          <div style={{ fontSize: 118, color: "#FFFFFF", whiteSpace: "nowrap", textShadow: "0 10px 34px rgba(0,0,0,0.55)" }}>__LINE2A__<span style={{ color: ACCENT2, textShadow: `0 0 36px ${ACCENT2}44` }}>__LINE2B__</span></div>
        </div>

        <div style={{ marginTop: 22, height: 5, width: 220, borderRadius: 999, background: `linear-gradient(90deg, ${ACCENT}, ${ACCENT2}, transparent)` }} />

        <div style={{ marginTop: 28, position: "relative", display: "flex", gap: 26 }}>
          <div style={{ flex: 1, borderRadius: 26, padding: "26px 32px", background: "linear-gradient(155deg, rgba(30,41,59,0.78), rgba(15,23,42,0.88))", border: "2px solid __LEFTBORDER__", boxShadow: "0 18px 42px rgba(0,0,0,0.45)", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 5, background: "__LEFTBAR__" }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: "__LEFTFORMULACOLOR__", whiteSpace: "nowrap" }}>__LEFTFORMULA__</div>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: "__LEFTBADGECOLOR__", background: "__LEFTBADGEBG__", borderRadius: 999, padding: "4px 12px" }}>__LEFTBADGE__</span>
            </div>
            <div style={{ marginTop: 14, fontSize: 33, fontWeight: 800, color: "rgba(203,213,225,0.86)", lineHeight: 1.3 }}>__LEFTDESC__</div>
          </div>

          <div style={{ flex: 1, borderRadius: 26, padding: "26px 32px", background: `linear-gradient(155deg, ${ACCENT}24, rgba(15,23,42,0.92))`, border: `2px solid ${ACCENT}`, boxShadow: `0 18px 44px ${ACCENT}22`, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 5, background: `linear-gradient(90deg, ${ACCENT}, ${ACCENT2})` }} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: ACCENT, whiteSpace: "nowrap" }}>__RIGHTFORMULA__</div>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: "__RIGHTBADGECOLOR__", background: "__RIGHTBADGEBG__", borderRadius: 999, padding: "4px 12px" }}>__RIGHTBADGE__</span>
            </div>
            <div style={{ marginTop: 14, fontSize: 33, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.3 }}>__RIGHTDESC__</div>
          </div>

          <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 52, height: 52, borderRadius: 999, background: "#0B1220", border: `2px solid ${ACCENT}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 900, color: ACCENT, boxShadow: `0 0 22px ${ACCENT}44` }}>__CONNECTOR__</div>
        </div>
      </div>

      {/* Bottom 3:4 footer zone (outside 16:9 safe band) */}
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
'''

# Style 2: swiss-editorial (Warm Ivory Magazine + Bold Ink Typography + Crisp Hairlines)
COVER_TPL_SWISS = '''import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT_FAMILY, MONO_FAMILY, useNotoFont } from "./theme";

const ACCENT = "__ACCENT__";
const ACCENT2 = "__ACCENT2__";
const FOOTER_TAGS = __FOOTERTAGS__;

export const Cover3x4: React.FC = () => {
  useNotoFont();
  return (
    <AbsoluteFill style={{ width: 1080, height: 1440, backgroundColor: "#F5F2EB", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* Fine Swiss drafting grid & subtle paper vignette */}
      <svg width="1080" height="1440" viewBox="0 0 1080 1440" style={{ position: "absolute", inset: 0, opacity: 0.45 }}>
        <defs>
          <pattern id="swissGrid" width="72" height="72" patternUnits="userSpaceOnUse">
            <path d="M 72 0 L 0 0 0 72" fill="none" stroke="rgba(15,23,42,0.08)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1080" height="1440" fill="url(#swissGrid)" />
      </svg>

      {/* Top 3:4 editorial masthead & giant numeral watermark (outside 16:9 band) */}
      <div style={{ position: "absolute", top: 68, left: 72, right: 72, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "3px solid #111827", paddingBottom: 18 }}>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 24, fontWeight: 900, letterSpacing: 4, color: "#111827" }}>__SERIESLABEL__</span>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, letterSpacing: 2, color: "#FFFFFF", backgroundColor: "#111827", padding: "6px 18px" }}>QUANT ARCHIVE</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", paddingTop: 10 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 800, color: ACCENT, letterSpacing: 3 }}>ISSUE // __EP__</span>
            <span style={{ fontSize: 26, fontWeight: 700, color: "#475569" }}>直观公式 · Python 实战 · 速查卡片</span>
          </div>
          <div style={{ fontFamily: MONO_FAMILY, fontSize: 168, fontWeight: 900, lineHeight: 0.82, color: "rgba(17,24,39,0.08)", letterSpacing: -6 }}>__EP__</div>
        </div>
      </div>

      {/* 16:9 centre-crop safe band (y: 422..1014) */}
      <div style={{ position: "absolute", top: 422, left: 72, right: 72, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "2px solid #111827", paddingTop: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ width: 16, height: 16, backgroundColor: ACCENT }} />
            <span style={{ fontSize: 32, fontWeight: 900, letterSpacing: 4, color: "#111827" }}>__SERIESNAME__</span>
          </div>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 28, fontWeight: 900, color: ACCENT, border: `2.5px solid ${ACCENT}`, padding: "5px 20px" }}>EP.__EP__</span>
        </div>

        <div style={{ marginTop: 22, fontWeight: 900, lineHeight: 1.13, letterSpacing: 1 }}>
          <div style={{ fontSize: 118, color: "#111827", whiteSpace: "nowrap" }}>__LINE1A__<span style={{ color: ACCENT }}>__LINE1B__</span></div>
          <div style={{ fontSize: 118, color: "#111827", whiteSpace: "nowrap" }}>__LINE2A__<span style={{ color: ACCENT2 }}>__LINE2B__</span></div>
        </div>

        <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ height: 6, width: 140, backgroundColor: ACCENT }} />
          <div style={{ height: 2, flex: 1, backgroundColor: "rgba(17,24,39,0.22)" }} />
        </div>

        <div style={{ marginTop: 26, position: "relative", display: "flex", gap: 24 }}>
          <div style={{ flex: 1, padding: "26px 30px", backgroundColor: "#FFFFFF", border: "2px solid #CBD5E1", boxShadow: "8px 8px 0px rgba(17,24,39,0.08)", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: "#475569", whiteSpace: "nowrap" }}>__LEFTFORMULA__</div>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: "#DC2626", backgroundColor: "rgba(220,38,38,0.10)", padding: "4px 12px" }}>__LEFTBADGE__</span>
            </div>
            <div style={{ marginTop: 14, fontSize: 33, fontWeight: 800, color: "#334155", lineHeight: 1.3 }}>__LEFTDESC__</div>
          </div>

          <div style={{ flex: 1, padding: "26px 30px", backgroundColor: "#111827", border: `2.5px solid #111827`, boxShadow: `8px 8px 0px ${ACCENT}`, position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: "#FFFFFF", whiteSpace: "nowrap" }}>__RIGHTFORMULA__</div>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: "#FFFFFF", backgroundColor: ACCENT, padding: "4px 12px" }}>__RIGHTBADGE__</span>
            </div>
            <div style={{ marginTop: 14, fontSize: 33, fontWeight: 900, color: "#F8FAFC", lineHeight: 1.3 }}>__RIGHTDESC__</div>
          </div>

          <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 50, height: 50, backgroundColor: "#F5F2EB", border: "2.5px solid #111827", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 900, color: "#111827" }}>__CONNECTOR__</div>
        </div>
      </div>

      {/* Bottom 3:4 editorial colophon (outside 16:9 band) */}
      <div style={{ position: "absolute", bottom: 84, left: 72, right: 72, display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {FOOTER_TAGS.map((tag: string) => (
            <span key={tag} style={{ fontSize: 27, fontWeight: 800, color: "#111827", backgroundColor: "#FFFFFF", border: "2px solid #111827", padding: "9px 22px", letterSpacing: 1 }}>{tag}</span>
          ))}
        </div>
        <div style={{ height: 2.5, backgroundColor: "#111827" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 26, fontWeight: 800, color: "#334155", letterSpacing: 1 }}>代码实战 · 一页速查卡</span>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 24, fontWeight: 900, color: ACCENT, letterSpacing: 2 }}>1080P // ED.__EP__</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
'''

# Style 3: obsidian-gold (Luxury Institutional Finance Report — Black + Champagne Gold)
COVER_TPL_OBSIDIAN = '''import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT_FAMILY, MONO_FAMILY, useNotoFont } from "./theme";

const GOLD = "#E6C27A";
const ACCENT2 = "__ACCENT2__";
const FOOTER_TAGS = __FOOTERTAGS__;

export const Cover3x4: React.FC = () => {
  useNotoFont();
  return (
    <AbsoluteFill style={{ width: 1080, height: 1440, backgroundColor: "#09090B", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* Warm champagne radial spotlight & subtle diagonal sheen */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(820px 620px at 50% 34%, rgba(230,194,122,0.16), transparent 68%), radial-gradient(640px 540px at 85% 88%, rgba(230,194,122,0.08), transparent 65%)" }} />
      <svg width="1080" height="1440" viewBox="0 0 1080 1440" style={{ position: "absolute", inset: 0, opacity: 0.25 }}>
        <defs>
          <pattern id="obsidianDiag" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="48" stroke="rgba(230,194,122,0.16)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1080" height="1440" fill="url(#obsidianDiag)" />
        {/* Outer architectural double border */}
        <rect x="34" y="34" width="1012" height="1372" fill="none" stroke="rgba(230,194,122,0.34)" strokeWidth="1.5" />
        <rect x="46" y="46" width="988" height="1348" fill="none" stroke="rgba(230,194,122,0.14)" strokeWidth="1" />
      </svg>

      {/* Top 3:4 institutional masthead (outside 16:9 band) */}
      <div style={{ position: "absolute", top: 82, left: 78, right: 78, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, letterSpacing: 5, color: GOLD }}>RESEARCH BRIEFING</span>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 800, letterSpacing: 3, color: "rgba(244,244,245,0.55)" }}>__SERIESLABEL__</span>
        </div>
        <div style={{ height: 1, background: `linear-gradient(90deg, ${GOLD}, rgba(230,194,122,0.15))` }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 26 }}>
          <div style={{ display: "flex", gap: 28 }}>
            <div style={{ borderLeft: `3px solid ${GOLD}`, paddingLeft: 16 }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 800, color: "rgba(230,194,122,0.7)", letterSpacing: 2 }}>FORMAT</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: "#F4F4F5", marginTop: 4 }}>推导 · 代码 · 速查</div>
            </div>
            <div style={{ borderLeft: "3px solid rgba(161,161,170,0.35)", paddingLeft: 16 }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 800, color: "rgba(161,161,170,0.7)", letterSpacing: 2 }}>LEVEL</div>
              <div style={{ fontSize: 26, fontWeight: 800, color: "#D4D4D8", marginTop: 4 }}>量化进阶精讲</div>
            </div>
          </div>
          <div style={{ fontFamily: MONO_FAMILY, fontSize: 78, fontWeight: 900, color: "rgba(230,194,122,0.18)", letterSpacing: -2 }}>No.__EP__</div>
        </div>
      </div>

      {/* 16:9 centre-crop safe band (y: 422..1014) */}
      <div style={{ position: "absolute", top: 422, left: 78, right: 78, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 28, height: 3, backgroundColor: GOLD }} />
            <span style={{ fontSize: 32, fontWeight: 900, letterSpacing: 5, color: "#F4F4F5" }}>__SERIESNAME__</span>
          </div>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 900, color: "#09090B", background: `linear-gradient(135deg, #F6DDA4, ${GOLD})`, padding: "7px 22px", letterSpacing: 2 }}>EP.__EP__</span>
        </div>

        <div style={{ marginTop: 26, fontWeight: 900, lineHeight: 1.15, letterSpacing: 2 }}>
          <div style={{ fontSize: 116, color: "#FAFAFA", whiteSpace: "nowrap" }}>__LINE1A__<span style={{ color: GOLD }}>__LINE1B__</span></div>
          <div style={{ fontSize: 116, color: "#FAFAFA", whiteSpace: "nowrap" }}>__LINE2A__<span style={{ color: GOLD }}>__LINE2B__</span></div>
        </div>

        <div style={{ marginTop: 22, height: 2, width: "100%", background: `linear-gradient(90deg, ${GOLD}, rgba(230,194,122,0.08))` }} />

        <div style={{ marginTop: 28, position: "relative", display: "flex", gap: 26 }}>
          <div style={{ flex: 1, borderRadius: 16, padding: "26px 30px", background: "linear-gradient(160deg, rgba(24,24,27,0.92), rgba(9,9,11,0.96))", border: "1.5px solid rgba(161,161,170,0.28)", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: "#A1A1AA", whiteSpace: "nowrap" }}>__LEFTFORMULA__</div>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: "__LEFTBADGECOLOR__", background: "__LEFTBADGEBG__", borderRadius: 8, padding: "4px 12px" }}>__LEFTBADGE__</span>
            </div>
            <div style={{ marginTop: 14, fontSize: 33, fontWeight: 800, color: "#D4D4D8", lineHeight: 1.3 }}>__LEFTDESC__</div>
          </div>

          <div style={{ flex: 1, borderRadius: 16, padding: "26px 30px", background: "linear-gradient(160deg, rgba(230,194,122,0.16), rgba(18,16,12,0.96))", border: `1.5px solid ${GOLD}`, boxShadow: "0 18px 46px rgba(230,194,122,0.14)", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: GOLD, whiteSpace: "nowrap" }}>__RIGHTFORMULA__</div>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: "#09090B", backgroundColor: GOLD, borderRadius: 8, padding: "4px 12px" }}>__RIGHTBADGE__</span>
            </div>
            <div style={{ marginTop: 14, fontSize: 33, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.3 }}>__RIGHTDESC__</div>
          </div>

          <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 50, height: 50, borderRadius: 999, backgroundColor: "#09090B", border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO_FAMILY, fontSize: 24, fontWeight: 900, color: GOLD }}>__CONNECTOR__</div>
        </div>
      </div>

      {/* Bottom 3:4 footer (outside 16:9 band) */}
      <div style={{ position: "absolute", bottom: 88, left: 78, right: 78, display: "flex", flexDirection: "column", gap: 26 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {FOOTER_TAGS.map((tag: string) => (
            <span key={tag} style={{ fontSize: 27, fontWeight: 800, color: "#F4F4F5", background: "rgba(24,24,27,0.85)", border: "1.5px solid rgba(230,194,122,0.34)", borderRadius: 8, padding: "10px 22px", letterSpacing: 1 }}>{tag}</span>
          ))}
        </div>
        <div style={{ height: 1, background: "linear-gradient(90deg, rgba(230,194,122,0.45), transparent)" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 25, fontWeight: 700, color: "rgba(212,212,216,0.75)", letterSpacing: 2 }}>代码实战 · 一页速查卡</span>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 23, fontWeight: 800, color: GOLD, letterSpacing: 3 }}>1080P · EDITION</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
'''

# Style 4: bento-glass (Apple Keynote / Linear Aurora Mesh + Frosted Glass Bento Stage)
COVER_TPL_BENTO = '''import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT_FAMILY, MONO_FAMILY, useNotoFont } from "./theme";

const ACCENT = "__ACCENT__";
const ACCENT2 = "__ACCENT2__";
const FOOTER_TAGS = __FOOTERTAGS__;

export const Cover3x4: React.FC = () => {
  useNotoFont();
  return (
    <AbsoluteFill style={{ width: 1080, height: 1440, backgroundColor: "#050816", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* Lush multi-point aurora mesh */}
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(680px 580px at 16% 18%, ${ACCENT2}34, transparent 62%), radial-gradient(720px 620px at 86% 32%, ${ACCENT}2e, transparent 64%), radial-gradient(780px 620px at 50% 92%, ${ACCENT2}22, transparent 66%)` }} />

      {/* Top 3:4 floating bento status strip (outside 16:9 band) */}
      <div style={{ position: "absolute", top: 72, left: 68, right: 68, display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 28px", borderRadius: 24, background: "rgba(255,255,255,0.05)", border: "1.5px solid rgba(255,255,255,0.12)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ width: 14, height: 14, borderRadius: 999, background: ACCENT2, boxShadow: `0 0 16px ${ACCENT2}` }} />
            <span style={{ fontFamily: MONO_FAMILY, fontSize: 23, fontWeight: 800, color: "#E2E8F0", letterSpacing: 2 }}>__SERIESLABEL__</span>
          </div>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 21, fontWeight: 800, color: ACCENT, background: `${ACCENT}1f`, borderRadius: 999, padding: "6px 18px" }}>PYTHON LAB</span>
        </div>
        {/* Decorative mini signal bars */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 120, padding: "0 18px", opacity: 0.72 }}>
          {[36, 58, 44, 78, 64, 96, 82, 114, 92, 120, 102, 88].map((h, i) => (
            <div key={i} style={{ flex: 1, height: h, borderRadius: 10, background: i >= 8 ? `linear-gradient(180deg, ${ACCENT}, ${ACCENT2}44)` : `linear-gradient(180deg, ${ACCENT2}88, rgba(255,255,255,0.04))`, border: "1px solid rgba(255,255,255,0.12)" }} />
          ))}
        </div>
      </div>

      {/* 16:9 centre-crop safe band: unified frosted glass Bento Stage (y: 418..1018) */}
      <div style={{ position: "absolute", top: 418, left: 60, right: 60, borderRadius: 38, padding: "36px 40px 38px", background: "linear-gradient(160deg, rgba(255,255,255,0.09), rgba(15,23,42,0.78))", border: "1.5px solid rgba(255,255,255,0.18)", boxShadow: "0 28px 80px rgba(0,0,0,0.58)", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 30, fontWeight: 900, letterSpacing: 4, color: "rgba(241,245,249,0.92)", background: "rgba(255,255,255,0.08)", borderRadius: 999, padding: "8px 24px", border: "1px solid rgba(255,255,255,0.14)" }}>__SERIESNAME__</span>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 28, fontWeight: 900, color: "#050816", background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT2})`, borderRadius: 999, padding: "8px 26px" }}>EP.__EP__</span>
        </div>

        <div style={{ marginTop: 22, fontWeight: 900, lineHeight: 1.13, letterSpacing: 1 }}>
          <div style={{ fontSize: 112, color: "#FFFFFF", whiteSpace: "nowrap" }}>__LINE1A__<span style={{ color: ACCENT }}>__LINE1B__</span></div>
          <div style={{ fontSize: 112, color: "#FFFFFF", whiteSpace: "nowrap" }}>__LINE2A__<span style={{ color: ACCENT2 }}>__LINE2B__</span></div>
        </div>

        <div style={{ marginTop: 26, position: "relative", display: "flex", gap: 22 }}>
          <div style={{ flex: 1, borderRadius: 24, padding: "24px 28px", background: "rgba(2,6,23,0.62)", border: "1.5px solid rgba(255,255,255,0.12)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 36, fontWeight: 900, color: "rgba(226,232,240,0.72)", whiteSpace: "nowrap" }}>__LEFTFORMULA__</div>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 21, fontWeight: 900, color: "__LEFTBADGECOLOR__", background: "__LEFTBADGEBG__", borderRadius: 999, padding: "4px 12px" }}>__LEFTBADGE__</span>
            </div>
            <div style={{ marginTop: 12, fontSize: 31, fontWeight: 800, color: "rgba(203,213,225,0.86)", lineHeight: 1.3 }}>__LEFTDESC__</div>
          </div>

          <div style={{ flex: 1, borderRadius: 24, padding: "24px 28px", background: `linear-gradient(145deg, ${ACCENT}26, ${ACCENT2}18)`, border: `1.5px solid ${ACCENT}cc` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 36, fontWeight: 900, color: ACCENT, whiteSpace: "nowrap" }}>__RIGHTFORMULA__</div>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 21, fontWeight: 900, color: "__RIGHTBADGECOLOR__", background: "__RIGHTBADGEBG__", borderRadius: 999, padding: "4px 12px" }}>__RIGHTBADGE__</span>
            </div>
            <div style={{ marginTop: 12, fontSize: 31, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.3 }}>__RIGHTDESC__</div>
          </div>

          <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 48, height: 48, borderRadius: 999, background: "#0B1120", border: `2px solid ${ACCENT2}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO_FAMILY, fontSize: 24, fontWeight: 900, color: ACCENT2 }}>__CONNECTOR__</div>
        </div>
      </div>

      {/* Bottom 3:4 bento pill bar (outside 16:9 band) */}
      <div style={{ position: "absolute", bottom: 84, left: 68, right: 68, display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {FOOTER_TAGS.map((tag: string) => (
            <span key={tag} style={{ fontSize: 27, fontWeight: 800, color: "#F1F5F9", background: "rgba(255,255,255,0.07)", border: "1.5px solid rgba(255,255,255,0.16)", borderRadius: 999, padding: "10px 24px" }}>{tag}</span>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 26px", borderRadius: 20, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)" }}>
          <span style={{ fontSize: 25, fontWeight: 700, color: "rgba(226,232,240,0.8)" }}>代码实战 · 一页速查卡</span>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 23, fontWeight: 800, color: ACCENT2, letterSpacing: 2 }}>1080P · 30FPS</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
'''

# Style 5: blueprint-matrix (Prussian Engineering Blueprint + Dual-Scale Drafting Grid + Crosshairs)
COVER_TPL_BLUEPRINT = '''import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT_FAMILY, MONO_FAMILY, useNotoFont } from "./theme";

const ACCENT = "__ACCENT__";
const CYAN = "#38BDF8";
const FOOTER_TAGS = __FOOTERTAGS__;

export const Cover3x4: React.FC = () => {
  useNotoFont();
  return (
    <AbsoluteFill style={{ width: 1080, height: 1440, backgroundColor: "#071A2F", fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* Dual-scale blueprint drafting grid & registration marks */}
      <svg width="1080" height="1440" viewBox="0 0 1080 1440" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="bpMinor" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(56,189,248,0.09)" strokeWidth="1" />
          </pattern>
          <pattern id="bpMajor" width="120" height="120" patternUnits="userSpaceOnUse">
            <rect width="120" height="120" fill="url(#bpMinor)" />
            <path d="M 120 0 L 0 0 0 120" fill="none" stroke="rgba(56,189,248,0.22)" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="1080" height="1440" fill="url(#bpMajor)" />
        {/* Outer technical frame */}
        <rect x="44" y="44" width="992" height="1352" fill="none" stroke="rgba(56,189,248,0.42)" strokeWidth="2" />
        {/* Geometric compass arc in top 3:4 zone */}
        <circle cx="880" cy="220" r="140" fill="none" stroke="rgba(56,189,248,0.24)" strokeWidth="1.5" strokeDasharray="8 6" />
        <circle cx="880" cy="220" r="88" fill="none" stroke="rgba(251,191,36,0.28)" strokeWidth="1.5" />
        <line x1="710" y1="220" x2="1036" y2="220" stroke="rgba(56,189,248,0.24)" strokeWidth="1.5" />
        <line x1="880" y1="60" x2="880" y2="380" stroke="rgba(56,189,248,0.24)" strokeWidth="1.5" />
      </svg>

      {/* Top 3:4 engineering spec block (outside 16:9 band) */}
      <div style={{ position: "absolute", top: 76, left: 76, right: 76, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1.5px solid rgba(56,189,248,0.38)", paddingBottom: 14 }}>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: CYAN, letterSpacing: 3 }}>SPEC // __SERIESLABEL__</span>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 20, fontWeight: 800, color: "rgba(224,242,254,0.68)", letterSpacing: 2 }}>REV.02 · 1080×1440</span>
        </div>
        <div style={{ display: "flex", gap: 20, paddingTop: 18 }}>
          <div style={{ padding: "12px 20px", border: "1.5px dashed rgba(56,189,248,0.45)", background: "rgba(7,26,47,0.75)" }}>
            <div style={{ fontFamily: MONO_FAMILY, fontSize: 18, color: CYAN, fontWeight: 800 }}>FIG.__EP__</div>
            <div style={{ fontSize: 24, color: "#E0F2FE", fontWeight: 800, marginTop: 4 }}>数理直觉与工程落地</div>
          </div>
        </div>
      </div>

      {/* 16:9 centre-crop safe band (y: 422..1014) */}
      <div style={{ position: "absolute", top: 422, left: 76, right: 76, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 900, color: CYAN }}>[+]</span>
            <span style={{ fontSize: 32, fontWeight: 900, letterSpacing: 4, color: "#E0F2FE" }}>__SERIESNAME__</span>
          </div>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 28, fontWeight: 900, color: ACCENT, background: "rgba(7,26,47,0.85)", border: `2px solid ${ACCENT}`, padding: "6px 22px" }}>EP.__EP__</span>
        </div>

        <div style={{ marginTop: 22, fontWeight: 900, lineHeight: 1.14, letterSpacing: 2 }}>
          <div style={{ fontSize: 118, color: "#F8FAFC", whiteSpace: "nowrap" }}>__LINE1A__<span style={{ color: ACCENT }}>__LINE1B__</span></div>
          <div style={{ fontSize: 118, color: "#F8FAFC", whiteSpace: "nowrap" }}>__LINE2A__<span style={{ color: CYAN }}>__LINE2B__</span></div>
        </div>

        <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ height: 4, width: 180, backgroundColor: CYAN }} />
          <div style={{ height: 2, flex: 1, borderTop: "2px dashed rgba(56,189,248,0.45)" }} />
        </div>

        <div style={{ marginTop: 28, position: "relative", display: "flex", gap: 26 }}>
          <div style={{ flex: 1, padding: "26px 30px", backgroundColor: "rgba(6,20,38,0.86)", border: "2px dashed rgba(148,163,184,0.48)", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: "#94A3B8", whiteSpace: "nowrap" }}>__LEFTFORMULA__</div>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: "__LEFTBADGECOLOR__", background: "__LEFTBADGEBG__", padding: "4px 12px" }}>__LEFTBADGE__</span>
            </div>
            <div style={{ marginTop: 14, fontSize: 33, fontWeight: 800, color: "#CBD5E1", lineHeight: 1.3 }}>__LEFTDESC__</div>
          </div>

          <div style={{ flex: 1, padding: "26px 30px", backgroundColor: "rgba(12,42,74,0.92)", border: `2.5px solid ${CYAN}`, boxShadow: "0 0 36px rgba(56,189,248,0.18)", position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontFamily: MONO_FAMILY, fontSize: 38, fontWeight: 900, color: ACCENT, whiteSpace: "nowrap" }}>__RIGHTFORMULA__</div>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: "#071A2F", backgroundColor: CYAN, padding: "4px 12px" }}>__RIGHTBADGE__</span>
            </div>
            <div style={{ marginTop: 14, fontSize: 33, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.3 }}>__RIGHTDESC__</div>
          </div>

          <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 50, height: 50, backgroundColor: "#071A2F", border: `2px solid ${CYAN}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 900, color: CYAN }}>__CONNECTOR__</div>
        </div>
      </div>

      {/* Bottom 3:4 blueprint title block (outside 16:9 band) */}
      <div style={{ position: "absolute", bottom: 84, left: 76, right: 76, display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {FOOTER_TAGS.map((tag: string) => (
            <span key={tag} style={{ fontFamily: MONO_FAMILY, fontSize: 26, fontWeight: 800, color: "#E0F2FE", backgroundColor: "rgba(12,42,74,0.78)", border: "1.5px solid rgba(56,189,248,0.42)", padding: "9px 22px" }}>{tag}</span>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", border: "1.5px solid rgba(56,189,248,0.42)", backgroundColor: "rgba(6,20,38,0.82)" }}>
          <div style={{ padding: "14px 22px", fontSize: 25, fontWeight: 800, color: "#BAE6FD", borderRight: "1.5px solid rgba(56,189,248,0.42)" }}>代码实战 · 一页速查卡</div>
          <div style={{ padding: "14px 24px", fontFamily: MONO_FAMILY, fontSize: 24, fontWeight: 900, color: ACCENT, letterSpacing: 2 }}>1080P</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
'''

COVER_STYLES = {
    "cyber-telemetry": ("深空科技 · 双色环境光 + 数据曲线 + 终端顶栏", COVER_TPL_CYBER),
    "swiss-editorial": ("瑞士画报 · 暖象牙白浅底 + 粗黑排版 + 高反差硬阴影", COVER_TPL_SWISS),
    "obsidian-gold": ("黑金研报 · 曜石黑 + 香槟金双框 + 机构研报风", COVER_TPL_OBSIDIAN),
    "bento-glass": ("极光磨砂 · 霓虹渐变网格 + Apple/Linear 玻璃 Bento 舞台", COVER_TPL_BENTO),
    "blueprint-matrix": ("精密蓝图 · 普鲁士蓝双尺度工程网格 + 准星标尺", COVER_TPL_BLUEPRINT),
}

def cover_tsx(d, style_override=None):
    """Render Cover3x4.tsx in one of the registered high-end cover styles.

    All styles keep the main title + dual/contrast cards inside the 16:9
    centre-crop safe band (y: 418..1018) while framing the 3:4 top/bottom zones.
    """
    c = d["cover"]
    ep_id = d.get("episodeId", "")
    style_name = (style_override or c.get("style") or "cyber-telemetry").strip()
    if style_name not in COVER_STYLES:
        raise ValueError(f"Unknown cover style '{style_name}'. Available: {list(COVER_STYLES)}")

    palette_map = SWISS_PALETTES if style_name == "swiss-editorial" else SERIES_PALETTES
    default_acc, default_acc2 = ("#D9381E", "#1D4ED8") if style_name == "swiss-editorial" else ("#FBBF24", "#38BDF8")
    for prefix, pair in palette_map.items():
        if ep_id.startswith(prefix):
            default_acc, default_acc2 = pair
            break

    accent = c.get("accent", default_acc)
    accent2 = c.get("accent2", default_acc2)
    footer_tags = [t.strip() for t in re.split(r"[·•|]+", c.get("footer", "")) if t.strip()]
    mode = c.get("cardMode", "contrast")
    if mode == "dual":
        left_border = f"{accent2}66"
        left_bar = f"linear-gradient(90deg, {accent2}, {accent2}44)"
        left_formula_color = accent2
        left_badge, left_badge_color, left_badge_bg = c.get("leftBadge", "01"), accent2, f"{accent2}22"
        right_badge, right_badge_color, right_badge_bg = c.get("rightBadge", "02"), accent, f"{accent}22"
        connector = c.get("connector", "+")
    else:
        left_border = "rgba(148,163,184,0.22)"
        left_bar = "linear-gradient(90deg, rgba(248,113,113,0.75), rgba(148,163,184,0.25))"
        left_formula_color = "rgba(226,232,240,0.68)"
        left_badge, left_badge_color, left_badge_bg = c.get("leftBadge", "✕"), "#F87171", "rgba(248,113,113,0.14)"
        right_badge, right_badge_color, right_badge_bg = c.get("rightBadge", "✓"), "#34D399", "rgba(52,211,153,0.16)"
        connector = c.get("connector", "→")

    _, tpl = COVER_STYLES[style_name]
    out = tpl
    for k, v in [("__SERIESNAME__", d.get("seriesName", "数理基础系列")),
                 ("__SERIESLABEL__", d.get("seriesLabel", f'EP.{d["ep"]}')),
                 ("__EP__", d["ep"]),
                 ("__ACCENT__", accent), ("__ACCENT2__", accent2),
                 ("__FOOTERTAGS__", js(footer_tags)),
                 ("__LEFTBORDER__", left_border),
                 ("__LEFTBAR__", left_bar),
                 ("__LEFTFORMULACOLOR__", left_formula_color),
                 ("__LEFTBADGE__", left_badge),
                 ("__LEFTBADGECOLOR__", left_badge_color),
                 ("__LEFTBADGEBG__", left_badge_bg),
                 ("__RIGHTBADGE__", right_badge),
                 ("__RIGHTBADGECOLOR__", right_badge_color),
                 ("__RIGHTBADGEBG__", right_badge_bg),
                 ("__CONNECTOR__", connector),
                 ("__LINE1A__", c["line1a"]), ("__LINE1B__", c["line1b"]),
                 ("__LINE2A__", c["line2a"]), ("__LINE2B__", c["line2b"]),
                 ("__LEFTFORMULA__", c["leftFormula"]), ("__LEFTDESC__", c["leftDesc"]),
                 ("__RIGHTFORMULA__", c["rightFormula"]), ("__RIGHTDESC__", c["rightDesc"])]:
        out = out.replace(k, v)
    return out

# --- workflow evaluation (docs/workflow-evaluation.md) ---
DIMENSIONS = ["sceneTemplate", "paramConfig", "generatableContent",
              "coverTemplate", "publishCollection", "reuseCount"]

def evaluate(d):
    wf = d.get("workflow", {})
    scores = wf.get("scores", {})
    missing = [k for k in DIMENSIONS if k not in scores]
    if missing:
        return {"verdict": "unevaluated", "missing": missing,
                "note": "fill workflow.scores (0-2 each) per docs/workflow-evaluation.md"}
    total = sum(int(scores[k]) for k in DIMENSIONS)
    verdict = "reuse" if total >= 9 else "extend" if total >= 6 else "oneoff"
    return {"scores": scores, "total": total, "max": 12, "verdict": verdict,
            "rationale": wf.get("rationale", "")}

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("spec", nargs="?", help="Path to episode spec JSON")
    ap.add_argument("--out", default=str(ROOT), help="repo root to write into (default: this repo)")
    ap.add_argument("--dry-run", action="store_true", help="print files that would be written")
    ap.add_argument("--evaluate", action="store_true", help="print workflow evaluation only")
    ap.add_argument("--style", default="", help="override cover style (see --list-styles)")
    ap.add_argument("--list-styles", action="store_true", help="list available cover styles and exit")
    a = ap.parse_args()
    if a.list_styles:
        for name, (desc, _) in COVER_STYLES.items():
            print(f"  {name:18s} - {desc}")
        return
    if not a.spec:
        ap.error("spec is required unless --list-styles is passed")
    d = json.loads(pathlib.Path(a.spec).read_text(encoding="utf-8"))
    ev = evaluate(d)
    print(json.dumps(ev, ensure_ascii=False))
    if a.evaluate:
        return
    if ev["verdict"] == "unevaluated":
        sys.exit("topic not evaluated yet: fill workflow.scores first (docs/workflow-evaluation.md)")
    out_root = pathlib.Path(a.out)
    cfg = {
        "episodeId": d["episodeId"],
        "seriesLabel": d.get("seriesLabel", f'MATH SERIES · EP.{d["ep"]}'),
        "seriesName": d.get("seriesName", "数理基础系列"),
        "collection": d.get("collection", "数理基础精讲"),
        "workflow": ev,
        "voice": "zh-CN-YunxiNeural", "rate": "+8%", "fps": 30,
        "xingWords": ["执行","运行","可行","银行","行业","行为","进行","不行","并行","都行","先行"],
        "bilibili": {"title": d["biliTitle"], "tid": 230, "copyright": 1, "tags": d["tags"], "desc": d["desc"]},
        "scenes": [{"id": s["id"], "title": s["id"], "text": s["text"]} for s in d["scenes"]],
    }
    files = {"episode.config.json": json.dumps(cfg, ensure_ascii=False, indent=2) + "\n"}
    for i in range(4):
        files[f"src/scenes/Scene{i+1}.tsx"] = scene_tsx(i, d["scenes"][i])
    files["src/scenes/Scene5.tsx"] = scene5_tsx(d["scenes"][4])
    s6 = d["scenes"][5]
    files["src/scenes/Scene6.tsx"] = (SCENE6_TPL.replace("__EP__", d["ep"])
        .replace("__SERIESLABEL__", d.get("seriesLabelPrefix", "MATH SERIES"))
        .replace("__OUTRO__", s6["outroTitle"]).replace("__NEXT__", s6["nextTitle"])
        .replace("__NEXTDESC__", s6["nextDesc"]))
    files["src/Cover3x4.tsx"] = cover_tsx(d, style_override=a.style or None)
    for rel, content in files.items():
        if a.dry_run:
            print("would write", rel, len(content))
        else:
            dest = out_root / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(content, encoding="utf-8")
            print("wrote", rel)
    print("generated", d["episodeId"], "verdict", ev["verdict"])

if __name__ == "__main__":
    main()
