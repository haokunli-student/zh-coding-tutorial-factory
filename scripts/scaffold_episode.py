#!/usr/bin/env python3
"""Episode scaffold: topic spec JSON -> episode.config.json + Scene1-6.tsx + Cover3x4.tsx.

Workflow: evaluate topic first (docs/workflow-evaluation.md), extend this
scaffold if needed and push it, then generate the episode with it.
Usage:
  python3 scripts/scaffold_episode.py templates/math-ep04.spec.json [--style STYLE] [--out DIR] [--dry-run]
  python3 scripts/scaffold_episode.py <spec.json> --evaluate   # score only, write nothing
Spec schema: see docs/workflow-evaluation.md and templates/math-ep04.spec.json.
"""
import argparse, json, sys, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import cover_styles  # noqa: E402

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


def cover_tsx(d, style=None):
    """Render Cover3x4.tsx using the pluggable style registry in cover_styles.py."""
    return cover_styles.render_cover_tsx(d, style_override=style)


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
    ap.add_argument("spec")
    ap.add_argument("--style", default="", choices=[""] + cover_styles.list_styles(),
                    help="Override cover style architecture")
    ap.add_argument("--out", default=str(ROOT), help="repo root to write into (default: this repo)")
    ap.add_argument("--dry-run", action="store_true", help="print files that would be written")
    ap.add_argument("--evaluate", action="store_true", help="print workflow evaluation only")
    a = ap.parse_args()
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
    files["src/Cover3x4.tsx"] = cover_tsx(d, style=a.style or None)
    for rel, content in files.items():
        if a.dry_run:
            print("would write", rel, len(content))
        else:
            dest = out_root / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(content, encoding="utf-8")
            print("wrote", rel)
    print("generated", d["episodeId"], "verdict", ev["verdict"], "cover_style", a.style or d.get("cover", {}).get("style", cover_styles.DEFAULT_STYLE))

if __name__ == "__main__":
    main()
