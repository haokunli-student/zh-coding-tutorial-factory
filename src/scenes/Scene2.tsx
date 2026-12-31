import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_MERGE = cueFrame(WORDS, "先看", 160);
const CUE_INNER = cueFrame(WORDS, "inner", 280);
const CUE_LEFT = cueFrame(WORDS, "left", 360);
const CUE_RIGHT = cueFrame(WORDS, "right", 430);
const CUE_OUTER = cueFrame(WORDS, "outer", 500);
const CUE_LEFT_ON = cueFrame(WORDS, "left_on", 640);
const CUE_CONCAT = cueFrame(WORDS, "第二个大招", 760);
const CUE_AXIS0 = cueFrame(WORDS, "纵向", 880);
const CUE_AXIS1 = cueFrame(WORDS, "横向", 1080);

const CODE_LINES = [
  "# 1. pd.merge：按关联键 SQL 风格连接",
  'pd.merge(orders, users, on="uid", how="inner")  # 交集',
  'pd.merge(orders, users, on="uid", how="left")   # 保左表',
  'pd.merge(orders, users, on="uid", how="right")  # 保右表',
  'pd.merge(orders, users, on="uid", how="outer")  # 全并集',
  "# 连接列名不同 → left_on + right_on",
  'pd.merge(orders, users, left_on="uid", right_on="id")',
  "",
  "# 2. pd.concat：同结构表格直接拼装",
  "pd.concat([df1, df2], axis=0, ignore_index=True)  # 纵向",
  "pd.concat([df1, df2], axis=1)                     # 横向",
];

const JOIN_MODES = [
  { key: "inner", label: "交集", desc: "只留两边都有的键", rows: "uid=[1]", color: COLORS.cyan },
  { key: "left", label: "保左表", desc: "左表全留，右缺补 NaN", rows: "uid=[1, 2]", color: COLORS.emerald },
  { key: "right", label: "保右表", desc: "右表全留，左缺补 NaN", rows: "uid=[1, 3]", color: COLORS.violet },
  { key: "outer", label: "全并集", desc: "两边全留，缺处补 NaN", rows: "uid=[1, 2, 3]", color: COLORS.amber },
];

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();

  const concatMode = frame >= CUE_CONCAT;
  const axis1Mode = frame >= CUE_AXIS1;
  const activeJoin =
    frame >= CUE_OUTER
      ? "outer"
      : frame >= CUE_RIGHT
      ? "right"
      : frame >= CUE_LEFT
      ? "left"
      : frame >= CUE_INNER
      ? "inner"
      : "inner";

  let visibleLines = 5;
  if (frame >= CUE_LEFT_ON) visibleLines = 7;
  if (frame >= CUE_CONCAT) visibleLines = 10;
  if (frame >= CUE_AXIS1) visibleLines = 11;

  let activeLines: number[] = [];
  if (frame >= CUE_AXIS1) activeLines = [11];
  else if (frame >= CUE_AXIS0) activeLines = [9, 10];
  else if (frame >= CUE_CONCAT) activeLines = [9, 10];
  else if (frame >= CUE_LEFT_ON) activeLines = [6, 7];
  else if (frame >= CUE_OUTER) activeLines = [5];
  else if (frame >= CUE_RIGHT) activeLines = [4];
  else if (frame >= CUE_LEFT) activeLines = [3];
  else if (frame >= CUE_MERGE) activeLines = [1, 2];

  const accent = concatMode ? COLORS.emerald : COLORS.cyan;

  return (
    <SceneLayout
      accent={accent}
      badge="02 / MERGE & CONCAT"
      title={
        <>
          多表合并：<span style={{ color: COLORS.cyan }}>pd.merge</span> 与{" "}
          <span style={{ color: COLORS.emerald }}>pd.concat</span>
        </>
      }
      subtitle="按键连接用 merge（inner/left/right/outer）· 同构拼装用 concat（axis=0/1）"
    >
      {/* Left Visual */}
      <div
        style={{
          flex: 0.96,
          borderRadius: 22,
          background: COLORS.card,
          border: `1.5px solid ${COLORS.cardBorder}`,
          padding: "22px 24px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
        }}
      >
        {/* Mode Tabs */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              background: !concatMode ? "rgba(56,189,248,0.18)" : "rgba(30,41,59,0.5)",
              border: `1.5px solid ${!concatMode ? COLORS.cyan : "rgba(148,163,184,0.2)"}`,
              fontFamily: MONO_FAMILY,
              fontSize: 19,
              fontWeight: 900,
              color: !concatMode ? COLORS.cyan : COLORS.muted,
              textAlign: "center",
            }}
          >
            pd.merge (SQL 按键连)
          </div>
          <div
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              background: concatMode ? "rgba(52,211,153,0.18)" : "rgba(30,41,59,0.5)",
              border: `1.5px solid ${concatMode ? COLORS.emerald : "rgba(148,163,184,0.2)"}`,
              fontFamily: MONO_FAMILY,
              fontSize: 19,
              fontWeight: 900,
              color: concatMode ? COLORS.emerald : COLORS.muted,
              textAlign: "center",
            }}
          >
            pd.concat (直接拼装)
          </div>
        </div>

        {!concatMode ? (
          <>
            {/* Input Tables */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div
                style={{
                  borderRadius: 12,
                  padding: "10px 14px",
                  background: "rgba(15,23,42,0.85)",
                  border: "1px solid rgba(56,189,248,0.35)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 900, color: COLORS.cyan }}>
                  orders (左)
                </span>
                <span style={{ fontFamily: MONO_FAMILY, fontSize: 17, color: COLORS.amber, fontWeight: 800 }}>
                  uid: [1, 2]
                </span>
              </div>
              <div
                style={{
                  borderRadius: 12,
                  padding: "10px 14px",
                  background: "rgba(15,23,42,0.85)",
                  border: "1px solid rgba(129,140,248,0.35)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 900, color: COLORS.violet }}>
                  users (右)
                </span>
                <span style={{ fontFamily: MONO_FAMILY, fontSize: 17, color: COLORS.amber, fontWeight: 800 }}>
                  {frame >= CUE_LEFT_ON ? "id: [1, 3]" : "uid: [1, 3]"}
                </span>
              </div>
            </div>

            {/* 4 Join Cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: 9, flex: 1, justifyContent: "center" }}>
              {JOIN_MODES.map((m) => {
                const isHit = activeJoin === m.key && frame < CUE_LEFT_ON;
                return (
                  <div
                    key={m.key}
                    style={{
                      borderRadius: 13,
                      padding: "10px 16px",
                      background: isHit ? `${m.color}22` : "rgba(15,23,42,0.65)",
                      border: `1.5px solid ${isHit ? m.color : "rgba(148,163,184,0.2)"}`,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div style={{ fontFamily: MONO_FAMILY, fontSize: 19, fontWeight: 900, color: m.color }}>
                        how="{m.key}" · {m.label}
                      </div>
                      <div style={{ fontFamily: FONT_FAMILY, fontSize: 16, color: COLORS.muted, marginTop: 2 }}>
                        {m.desc}
                      </div>
                    </div>
                    <div
                      style={{
                        fontFamily: MONO_FAMILY,
                        fontSize: 17,
                        fontWeight: 800,
                        color: COLORS.text,
                        padding: "5px 11px",
                        borderRadius: 9,
                        background: "#060b14",
                        border: `1px solid ${m.color}55`,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {m.rows}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* left_on / right_on callout */}
            <div
              style={{
                padding: "10px 14px",
                borderRadius: 12,
                background: frame >= CUE_LEFT_ON ? "rgba(251,191,36,0.16)" : "rgba(15,23,42,0.65)",
                border: `1.5px solid ${frame >= CUE_LEFT_ON ? COLORS.amber : "rgba(148,163,184,0.2)"}`,
                fontFamily: MONO_FAMILY,
                fontSize: 17,
                fontWeight: 800,
                color: frame >= CUE_LEFT_ON ? COLORS.amber : COLORS.muted,
                textAlign: "center",
              }}
            >
              列名不同？用 left_on="uid", right_on="id"
            </div>
          </>
        ) : (
          /* Concat Mode Visual */
          <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1, justifyContent: "center" }}>
            {/* axis=0 Vertical */}
            <div
              style={{
                borderRadius: 18,
                padding: "20px 22px",
                background: !axis1Mode ? "rgba(52,211,153,0.15)" : "rgba(15,23,42,0.6)",
                border: `2px solid ${!axis1Mode ? COLORS.emerald : "rgba(148,163,184,0.2)"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 18,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.emerald }}>
                  axis=0 (默认 · 纵向堆叠行)
                </div>
                <div style={{ fontFamily: FONT_FAMILY, fontSize: 18, color: COLORS.text }}>
                  加 <span style={{ fontFamily: MONO_FAMILY, color: COLORS.amber }}>ignore_index=True</span> 重置连续行号 0, 1, 2, 3
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
                <div style={{ padding: "8px 24px", borderRadius: 8, background: "rgba(56,189,248,0.22)", border: `1.5px solid ${COLORS.cyan}`, fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 900, color: COLORS.cyan, textAlign: "center" }}>
                  df1 (行 0, 1)
                </div>
                <div style={{ padding: "8px 24px", borderRadius: 8, background: "rgba(52,211,153,0.22)", border: `1.5px solid ${COLORS.emerald}`, fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 900, color: COLORS.emerald, textAlign: "center" }}>
                  df2 (行 2, 3)
                </div>
              </div>
            </div>

            {/* axis=1 Horizontal */}
            <div
              style={{
                borderRadius: 18,
                padding: "20px 22px",
                background: axis1Mode ? "rgba(251,191,36,0.15)" : "rgba(15,23,42,0.6)",
                border: `2px solid ${axis1Mode ? COLORS.amber : "rgba(148,163,184,0.2)"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 18,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 22, fontWeight: 900, color: COLORS.amber }}>
                  axis=1 (横向并排拼列)
                </div>
                <div style={{ fontFamily: FONT_FAMILY, fontSize: 18, color: COLORS.text }}>
                  按行索引对齐，把新特征列直接拼到右侧
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                <div style={{ padding: "18px 16px", borderRadius: 8, background: "rgba(56,189,248,0.22)", border: `1.5px solid ${COLORS.cyan}`, fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 900, color: COLORS.cyan }}>
                  df1 列
                </div>
                <div style={{ padding: "18px 16px", borderRadius: 8, background: "rgba(251,191,36,0.22)", border: `1.5px solid ${COLORS.amber}`, fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 900, color: COLORS.amber }}>
                  df2 列
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="02_merge_concat.py"
          badge={concatMode ? "pd.concat" : "pd.merge"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={19}
          lineHeight={1.55}
          output={
            axis1Mode
              ? ["concat(axis=1) -> shape (2, 4)  # 横向增列"]
              : concatMode
              ? ["concat(axis=0, ignore_index=True) -> index [0,1,2,3]"]
              : frame >= CUE_LEFT_ON
              ? ["merge(left_on='uid', right_on='id') -> 成功匹配"]
              : undefined
          }
        />
      </div>
    </SceneLayout>
  );
};
