import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { Backdrop } from "../components/Backdrop";
import { CodeWindow } from "../components/CodeWindow";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const CODE_LINES = [
  "import pandas as pd",
  "",
  "df = pd.DataFrame({",
  '    "price": [102.5, 98.0, 115.2],',
  '    "vol":   [1200,  850,  2100],',
  '    "sector": ["AI", "Tech", "AI"],',
  '}, index=["a", "b", "c"])',
  "",
  's = df["price"]    # 共享行索引的 Series',
  "df.index           # Index(['a', 'b', 'c'])",
  "df.columns         # Index(['price', 'vol', 'sector'])",
  "df.dtypes          # float64 / int64 / object",
  "df.shape           # (3, 3)",
];

const ROWS = [
  { idx: "a", price: "102.5", vol: "1200", sector: "AI" },
  { idx: "b", price: "98.0", vol: "850", sector: "Tech" },
  { idx: "c", price: "115.2", vol: "2100", sector: "AI" },
];

const WORDS = SCENES_AUDIO[0].words;
const CUE_SERIES = cueFrame(WORDS, "Series", 349);
const CUE_DF = cueFrame(WORDS, "DataFrame", 416);
const CUE_EXTRACT = cueFrame(WORDS, "每一列", 563);
const CUE_INDEX = cueFrame(WORDS, "df.index", 748);
const CUE_COLUMNS = cueFrame(WORDS, "df.columns", 812);
const CUE_DTYPES = cueFrame(WORDS, "df.dtypes", 865);
const CUE_SHAPE = cueFrame(WORDS, "df.shape", 950);

const ATTRS = [
  { label: "df.index", desc: "行标签 ['a','b','c']", cue: CUE_INDEX, color: COLORS.amber },
  { label: "df.columns", desc: "列名 ['price','vol','sector']", cue: CUE_COLUMNS, color: COLORS.cyan },
  { label: "df.dtypes", desc: "每列数据类型", cue: CUE_DTYPES, color: COLORS.violet },
  { label: "df.shape", desc: "几行几列 (3, 3)", cue: CUE_SHAPE, color: COLORS.emerald },
];

export const Scene1SeriesDataFrame: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const headerY = interpolate(enter, [0, 1], [-18, 0]);

  const highlightSeries = frame >= CUE_SERIES && frame < CUE_DF;
  const extractActive = frame >= CUE_EXTRACT && frame < CUE_INDEX - 25;
  const showSeriesCol = frame >= CUE_EXTRACT;

  const extractProgress = spring({
    frame: Math.max(0, frame - CUE_EXTRACT),
    fps,
    config: { damping: 18, stiffness: 150 },
  });
  const seriesShiftX = showSeriesCol ? interpolate(extractProgress, [0, 1], [0, 26]) : 0;

  let visibleLines = 7;
  if (frame >= CUE_EXTRACT) visibleLines = 9;
  if (frame >= CUE_INDEX) visibleLines = 10;
  if (frame >= CUE_COLUMNS) visibleLines = 11;
  if (frame >= CUE_DTYPES) visibleLines = 12;
  if (frame >= CUE_SHAPE) visibleLines = 13;

  let activeLines: number[] = [];
  if (frame >= CUE_DF && frame < CUE_EXTRACT) activeLines = [3, 4, 5, 6, 7];
  else if (frame >= CUE_EXTRACT && frame < CUE_INDEX) activeLines = [9];
  else if (frame >= CUE_INDEX && frame < CUE_COLUMNS) activeLines = [10];
  else if (frame >= CUE_COLUMNS && frame < CUE_DTYPES) activeLines = [11];
  else if (frame >= CUE_DTYPES && frame < CUE_SHAPE) activeLines = [12];
  else if (frame >= CUE_SHAPE) activeLines = [13];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Backdrop accent={COLORS.cyan} />

      {/* Title Header */}
      <div
        style={{
          position: "absolute",
          top: 92,
          left: 72,
          right: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transform: `translateY(${headerY}px)`,
          opacity: enter,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 44,
              fontWeight: 900,
              color: COLORS.text,
              letterSpacing: -0.5,
            }}
          >
            核心结构：<span style={{ color: COLORS.emerald }}>Series</span> 与{" "}
            <span style={{ color: COLORS.cyan }}>DataFrame</span>
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 22,
              fontWeight: 600,
              color: COLORS.muted,
              marginTop: 6,
            }}
          >
            给纯数字矩阵装上「行标签 + 列名」，每列都是共享行索引的 Series
          </div>
        </div>
        <div
          style={{
            fontFamily: MONO_FAMILY,
            fontSize: 20,
            fontWeight: 800,
            color: COLORS.amber,
            padding: "8px 18px",
            borderRadius: 12,
            background: "rgba(251,191,36,0.12)",
            border: "1.5px solid rgba(251,191,36,0.38)",
          }}
        >
          01 / STRUCTURE
        </div>
      </div>

      {/* Main Split Content */}
      <div
        style={{
          position: "absolute",
          top: 222,
          left: 72,
          right: 72,
          bottom: 185,
          display: "flex",
          gap: 38,
          alignItems: "stretch",
        }}
      >
        {/* Left Visual: DataFrame Table + Extracted Series + 4 Attribute Cards */}
        <div style={{ flex: 1.05, display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              borderRadius: 22,
              background: COLORS.card,
              border: `1.5px solid ${COLORS.cardBorder}`,
              padding: "24px 26px",
              boxShadow: "0 18px 48px rgba(0,0,0,0.45)",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span
                style={{
                  fontFamily: MONO_FAMILY,
                  fontSize: 22,
                  fontWeight: 800,
                  color: COLORS.cyan,
                }}
              >
                df : DataFrame
              </span>
              <span
                style={{
                  fontFamily: FONT_FAMILY,
                  fontSize: 18,
                  fontWeight: 700,
                  color: extractActive ? COLORS.emerald : COLORS.muted,
                }}
              >
                {extractActive ? '抽出单列 df["price"] → Series' : "行标签 (index) × 列标签 (columns)"}
              </span>
            </div>

            {/* Table Grid */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: 18 }}>
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                {/* Header Row */}
                <div style={{ display: "grid", gridTemplateColumns: "68px 1fr 1fr 1fr", gap: 8 }}>
                  <div
                    style={{
                      fontFamily: MONO_FAMILY,
                      fontSize: 16,
                      fontWeight: 800,
                      color: COLORS.amber,
                      textAlign: "center",
                      padding: "8px 0",
                      borderRadius: 10,
                      background: frame >= CUE_INDEX && frame < CUE_COLUMNS ? "rgba(251,191,36,0.22)" : "rgba(251,191,36,0.08)",
                      border: `1px solid ${frame >= CUE_INDEX && frame < CUE_COLUMNS ? COLORS.amber : "rgba(251,191,36,0.25)"}`,
                    }}
                  >
                    index
                  </div>
                  {["price", "vol", "sector"].map((col, ci) => {
                    const colHit =
                      (frame >= CUE_COLUMNS && frame < CUE_DTYPES) ||
                      (ci === 0 && (highlightSeries || extractActive));
                    return (
                      <div
                        key={col}
                        style={{
                          fontFamily: MONO_FAMILY,
                          fontSize: 18,
                          fontWeight: 800,
                          color: ci === 0 && (highlightSeries || extractActive) ? COLORS.emerald : COLORS.cyan,
                          textAlign: "center",
                          padding: "8px 0",
                          borderRadius: 10,
                          background: colHit ? "rgba(56,189,248,0.22)" : "rgba(56,189,248,0.09)",
                          border: `1.5px solid ${colHit ? COLORS.cyan : "rgba(56,189,248,0.25)"}`,
                        }}
                      >
                        {col}
                      </div>
                    );
                  })}
                </div>

                {/* Data Rows */}
                {ROWS.map((row) => (
                  <div key={row.idx} style={{ display: "grid", gridTemplateColumns: "68px 1fr 1fr 1fr", gap: 8 }}>
                    <div
                      style={{
                        fontFamily: MONO_FAMILY,
                        fontSize: 20,
                        fontWeight: 900,
                        color: COLORS.amber,
                        textAlign: "center",
                        padding: "12px 0",
                        borderRadius: 10,
                        background:
                          frame >= CUE_INDEX && frame < CUE_COLUMNS ? "rgba(251,191,36,0.22)" : "rgba(251,191,36,0.07)",
                        border: `1.5px solid ${frame >= CUE_INDEX && frame < CUE_COLUMNS ? COLORS.amber : "rgba(251,191,36,0.22)"}`,
                      }}
                    >
                      "{row.idx}"
                    </div>
                    <div
                      style={{
                        fontFamily: MONO_FAMILY,
                        fontSize: 21,
                        fontWeight: 800,
                        color: highlightSeries || extractActive ? COLORS.emerald : COLORS.text,
                        textAlign: "center",
                        padding: "12px 0",
                        borderRadius: 10,
                        background:
                          highlightSeries || extractActive ? "rgba(52,211,153,0.18)" : "rgba(30,41,59,0.7)",
                        border: `1.5px solid ${
                          highlightSeries || extractActive ? COLORS.emerald : "rgba(148,163,184,0.18)"
                        }`,
                      }}
                    >
                      {row.price}
                    </div>
                    <div
                      style={{
                        fontFamily: MONO_FAMILY,
                        fontSize: 21,
                        fontWeight: 700,
                        color: COLORS.text,
                        textAlign: "center",
                        padding: "12px 0",
                        borderRadius: 10,
                        background: "rgba(30,41,59,0.7)",
                        border: "1.5px solid rgba(148,163,184,0.18)",
                      }}
                    >
                      {row.vol}
                    </div>
                    <div
                      style={{
                        fontFamily: MONO_FAMILY,
                        fontSize: 21,
                        fontWeight: 700,
                        color: "#e2e8f0",
                        textAlign: "center",
                        padding: "12px 0",
                        borderRadius: 10,
                        background: "rgba(30,41,59,0.7)",
                        border: "1.5px solid rgba(148,163,184,0.18)",
                      }}
                    >
                      {row.sector}
                    </div>
                  </div>
                ))}
              </div>

              {/* Extracted Series Mini Card */}
              {showSeriesCol && (
                <div
                  style={{
                    width: 158,
                    borderRadius: 14,
                    padding: "10px 12px",
                    background: "rgba(52,211,153,0.11)",
                    border: `1.5px solid ${COLORS.emerald}`,
                    transform: `translateX(${seriesShiftX - 18}px)`,
                    opacity: extractProgress,
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      fontFamily: MONO_FAMILY,
                      fontSize: 15,
                      fontWeight: 900,
                      color: COLORS.emerald,
                      textAlign: "center",
                      marginBottom: 8,
                    }}
                  >
                    Series (1D)
                  </div>
                  {ROWS.map((r) => (
                    <div
                      key={r.idx}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontFamily: MONO_FAMILY,
                        fontSize: 16,
                        fontWeight: 700,
                        padding: "6px 8px",
                        borderRadius: 6,
                        marginBottom: 5,
                        background: "rgba(6,11,22,0.75)",
                      }}
                    >
                      <span style={{ color: COLORS.amber }}>{r.idx}</span>
                      <span style={{ color: COLORS.text }}>{r.price}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 4 Attribute Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {ATTRS.map((attr) => {
              const active = frame >= attr.cue;
              const isCurrent =
                active &&
                ((attr.label === "df.index" && frame < CUE_COLUMNS) ||
                  (attr.label === "df.columns" && frame < CUE_DTYPES) ||
                  (attr.label === "df.dtypes" && frame < CUE_SHAPE) ||
                  attr.label === "df.shape");
              return (
                <div
                  key={attr.label}
                  style={{
                    borderRadius: 16,
                    padding: "16px 20px",
                    background: isCurrent ? `${attr.color}20` : COLORS.card,
                    border: `1.5px solid ${isCurrent ? attr.color : active ? `${attr.color}66` : COLORS.cardBorder}`,
                    opacity: active ? 1 : 0.45,
                  }}
                >
                  <div
                    style={{
                      fontFamily: MONO_FAMILY,
                      fontSize: 23,
                      fontWeight: 900,
                      color: active ? attr.color : COLORS.muted,
                    }}
                  >
                    {attr.label}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_FAMILY,
                      fontSize: 19,
                      fontWeight: 600,
                      color: COLORS.text,
                      marginTop: 6,
                    }}
                  >
                    {attr.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right CodeWindow */}
        <div style={{ flex: 0.98, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <CodeWindow
            title="01_structure.py"
            badge="Series / DataFrame"
            badgeColor={COLORS.emerald}
            lines={CODE_LINES}
            visibleLines={visibleLines}
            activeLines={activeLines}
            accentColor={COLORS.cyan}
            fontSize={21}
            lineHeight={1.55}
            output={
              frame >= CUE_SHAPE
                ? ["(3, 3)  # 3 行 × 3 列", "price: float64 | vol: int64"]
                : frame >= CUE_EXTRACT
                ? ["type(s) -> pandas.Series"]
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
};
