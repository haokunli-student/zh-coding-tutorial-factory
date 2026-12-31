import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[0].words;
const CUE_STEP1 = cueFrame(WORDS, "第一步", 220);
const CUE_PARSE = cueFrame(WORDS, "parse_dates", 420);
const CUE_DOWNCAST = cueFrame(WORDS, "类型降精度", 560);
const CUE_CAT = cueFrame(WORDS, "category", 740);

const CODE_LINES = [
  "import pandas as pd",
  "",
  "# 1. 按需读列 + 自动解析时间列（拒绝全表硬读）",
  "orders = pd.read_csv(",
  '    "orders.csv",',
  '    usecols=["order_id", "uid", "dt", "city", "amount"],',
  '    parse_dates=["dt"],',
  ")",
  "",
  "# 2. 类型降精度 + 低基数分类编码 → 内存立省 73%",
  "orders = orders.astype({",
  '    "uid": "int32",',
  '    "amount": "float32",',
  '    "city": "category",',
  "})",
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();

  const isDowncast = frame >= CUE_DOWNCAST;
  const isCat = frame >= CUE_CAT;

  let visibleLines = 8;
  if (frame >= CUE_DOWNCAST) visibleLines = 15;

  let activeLines: number[] = [];
  if (frame >= CUE_CAT) activeLines = [14, 15];
  else if (frame >= CUE_DOWNCAST) activeLines = [10, 11, 12, 13];
  else if (frame >= CUE_PARSE) activeLines = [7];
  else if (frame >= CUE_STEP1) activeLines = [4, 5, 6];

  const accent = isCat ? COLORS.emerald : isDowncast ? COLORS.amber : COLORS.cyan;

  return (
    <SceneLayout
      accent={accent}
      badge="01 / LOAD & DOWNCAST"
      title={
        <>
          实战第一步：<span style={{ color: COLORS.cyan }}>按需读表</span> 与{" "}
          <span style={{ color: COLORS.emerald }}>内存瘦身 73%</span>
        </>
      }
      subtitle="usecols + parse_dates 精准读取 · int32 / float32 / category 降维压缩"
    >
      {/* Left Visual: Memory Footprint Comparison */}
      <div
        style={{
          flex: 0.96,
          borderRadius: 22,
          background: COLORS.card,
          border: `1.5px solid ${COLORS.cardBorder}`,
          padding: "24px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
          justifyContent: "center",
          boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
        }}
      >
        {/* Memory Bars */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontFamily: FONT_FAMILY, fontSize: 23, fontWeight: 900, color: COLORS.text }}>
              📦 100 万行订单表内存占用对比
            </span>
            <span
              style={{
                fontFamily: MONO_FAMILY,
                fontSize: 17,
                fontWeight: 900,
                color: COLORS.emerald,
                padding: "4px 12px",
                borderRadius: 8,
                background: "rgba(52,211,153,0.18)",
              }}
            >
              -73% RAM
            </span>
          </div>

          {/* Before bar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 800 }}>
              <span style={{ color: COLORS.crimson }}>默认 pd.read_csv() (int64 / float64 / object)</span>
              <span style={{ color: COLORS.crimson }}>128 MB</span>
            </div>
            <div style={{ height: 22, borderRadius: 11, background: "rgba(15,23,42,0.9)", overflow: "hidden" }}>
              <div style={{ width: "96%", height: "100%", borderRadius: 11, background: COLORS.crimson }} />
            </div>
          </div>

          {/* After bar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6, opacity: isDowncast ? 1 : 0.45 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO_FAMILY, fontSize: 17, fontWeight: 800 }}>
              <span style={{ color: COLORS.emerald }}>降精度 + category (int32 / float32 / cat)</span>
              <span style={{ color: COLORS.emerald }}>34 MB</span>
            </div>
            <div style={{ height: 22, borderRadius: 11, background: "rgba(15,23,42,0.9)", overflow: "hidden" }}>
              <div style={{ width: isCat ? "26%" : "52%", height: "100%", borderRadius: 11, background: COLORS.emerald }} />
            </div>
          </div>
        </div>

        {/* Dtype Mapping Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            { col: "uid", from: "int64", to: "int32", color: COLORS.amber },
            { col: "amount", from: "float64", to: "float32", color: COLORS.amber },
            { col: "city", from: "object", to: "category", color: COLORS.emerald },
            { col: "dt", from: "str", to: "datetime64", color: COLORS.cyan },
          ].map((item) => (
            <div
              key={item.col}
              style={{
                borderRadius: 14,
                padding: "12px 16px",
                background: "#060b14",
                border: `1.5px solid ${item.color}55`,
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 18, fontWeight: 900, color: item.color }}>
                {item.col}
              </span>
              <span style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 700, color: COLORS.text }}>
                <span style={{ color: COLORS.muted, textDecoration: "line-through" }}>{item.from}</span> →{" "}
                <span style={{ color: item.color }}>{item.to}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="01_load_downcast.py"
          badge={isCat ? "34 MB (-73%)" : "read_csv"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.48}
          output={
            isCat
              ? ["orders.memory_usage(deep=True).sum() -> 34.2 MB (原 128 MB)"]
              : ["Loaded 5 cols, dt parsed as datetime64[ns]"]
          }
        />
      </div>
    </SceneLayout>
  );
};
