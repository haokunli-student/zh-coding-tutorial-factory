#!/usr/bin/env python3
"""Episode scaffold: topic spec JSON -> episode.config.json + Scene1-6.tsx + Cover3x4.tsx.

Workflow: evaluate topic first (docs/workflow-evaluation.md), extend this
scaffold if needed and push it, then generate the episode with it.
Usage:
  python3 scripts/scaffold_episode.py templates/math-ep04.spec.json [--out DIR] [--dry-run]
  python3 scripts/scaffold_episode.py <spec.json> --evaluate   # score only, write nothing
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

const CODE_LINES = [
__CODE__
];

export const Scene__N__: React.FC = () => {
  const frame = useCurrentFrame();
  const cueArr = [CUE_0, CUE_1, CUE_2, CUE_3];
  const activeIdx = cueArr.reduce((acc, c, idx) => (frame >= c ? idx : acc), 0);
  const visibleLines = Math.min(__NLINES__, 4 + activeIdx * 3);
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
          const on = frame >= cueArr[idx];
          const cur = idx === activeIdx;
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
          activeLines={[visibleLines]}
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

def scene_tsx(i, sc):
    cards = ",\n".join(f'  {{ title: {js(c[0])}, formula: {js(c[1])}, desc: {js(c[2])} }}' for c in sc["cards"])
    cues = "\n".join(f'const CUE_{j} = cueFrame(WORDS, {js(c)}, {150+j*220});' for j,c in enumerate(sc["cues"]))
    code = ",\n".join("  "+js(l) for l in sc["code"])
    out = SCENE_TPL
    for k,v in [("__I__",str(i)),("__N__",str(i+1)),("__CUES__",cues),("__CARDS__",cards),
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

COVER_TPL = '''import React from "react";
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
          <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: 4, color: "rgba(255,255,255,0.62)" }}>__SERIESNAME__</span>
          <span style={{ fontFamily: MONO_FAMILY, fontSize: 30, fontWeight: 800, color: ACCENT, border: `2px solid ${ACCENT}`, borderRadius: 999, padding: "8px 24px" }}>EP.__EP__</span>
        </div>
        <div style={{ marginTop: 34, fontWeight: 900, lineHeight: 1.18, letterSpacing: 2 }}>
          <div style={{ fontSize: 124, color: "#FFFFFF", whiteSpace: "nowrap" }}>__LINE1A__<span style={{ color: ACCENT }}>__LINE1B__</span></div>
          <div style={{ fontSize: 124, color: "#FFFFFF", whiteSpace: "nowrap" }}>__LINE2A__<span style={{ color: ACCENT }}>__LINE2B__</span></div>
        </div>
        <div style={{ marginTop: 44, display: "flex", gap: 28 }}>
          <div style={{ flex: 1, borderRadius: 28, padding: "30px 36px", background: "rgba(255,255,255,0.05)", border: "2px solid rgba(255,255,255,0.16)" }}>
            <div style={{ fontFamily: MONO_FAMILY, fontSize: 42, fontWeight: 800, color: "rgba(255,255,255,0.55)", whiteSpace: "nowrap" }}>__LEFTFORMULA__</div>
            <div style={{ marginTop: 18, fontSize: 36, fontWeight: 800, color: "rgba(255,255,255,0.78)" }}>__LEFTDESC__</div>
          </div>
          <div style={{ flex: 1, borderRadius: 28, padding: "30px 36px", background: "rgba(251,191,36,0.10)", border: `2px solid ${ACCENT}` }}>
            <div style={{ fontFamily: MONO_FAMILY, fontSize: 42, fontWeight: 800, color: ACCENT, whiteSpace: "nowrap" }}>__RIGHTFORMULA__</div>
            <div style={{ marginTop: 18, fontSize: 36, fontWeight: 800, color: "#FFFFFF" }}>__RIGHTDESC__</div>
          </div>
        </div>
        <div style={{ marginTop: "auto", fontSize: 34, fontWeight: 700, color: "rgba(255,255,255,0.55)", letterSpacing: 1 }}>__FOOTER__</div>
      </div>
    </AbsoluteFill>
  );
};
'''

def cover_tsx(d):
    """Two-line hook title + contrast cards, inside the 16:9 centre-crop safe band."""
    c = d["cover"]
    out = COVER_TPL
    for k, v in [("__SERIESNAME__", d.get("seriesName", "数理基础系列")), ("__EP__", d["ep"]),
                 ("__LINE1A__", c["line1a"]), ("__LINE1B__", c["line1b"]),
                 ("__LINE2A__", c["line2a"]), ("__LINE2B__", c["line2b"]),
                 ("__LEFTFORMULA__", c["leftFormula"]), ("__LEFTDESC__", c["leftDesc"]),
                 ("__RIGHTFORMULA__", c["rightFormula"]), ("__RIGHTDESC__", c["rightDesc"]),
                 ("__FOOTER__", c["footer"])]:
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
    ap.add_argument("spec")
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
    files["src/Cover3x4.tsx"] = cover_tsx(d)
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
