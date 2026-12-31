import React from "react";
import { useCurrentFrame } from "remotion";
import { SCENES_AUDIO } from "../captionsData";
import { CodeWindow } from "../components/CodeWindow";
import { SceneLayout } from "../components/SceneLayout";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { cueFrame } from "../utils/cue";

const WORDS = SCENES_AUDIO[1].words;
const CUE_DEDUP = cueFrame(WORDS, "drop_duplicates", 180);
const CUE_DROPNA = cueFrame(WORDS, "废行", 340);
const CUE_LOC = cueFrame(WORDS, "异常负值", 480);
const CUE_MERGE = cueFrame(WORDS, "validate", 760);

const CODE_LINES = [
  "# 1. 去重 + 清理缺少关键键的废行",
  'orders = orders.drop_duplicates(subset=["order_id"])',
  'orders = orders.dropna(subset=["uid", "dt"])',
  "",
  "# 2. 单步 .loc 修正异常负值，再 fillna 补齐",
  'orders.loc[orders["amount"] < 0, "amount"] = np.nan',
  'orders["amount"] = orders["amount"].fillna(orders["amount"].median())',
  "",
  "# 3. 左连接用户维表，加 validate 防多对多行数爆炸",
  "df = pd.merge(",
  '    orders, users, on="uid",',
  '    how="left", validate="many_to_one"',
  ")",
];

const CHECKLIST = [
  { num: "01", title: "重复订单号", fix: "drop_duplicates(subset=['order_id'])", cue: CUE_DEDUP, color: COLORS.cyan },
  { num: "02", title: "关键键缺失", fix: "dropna(subset=['uid', 'dt'])", cue: CUE_DROPNA, color: COLORS.amber },
  { num: "03", title: "异常负金额", fix: ".loc 置 NaN + median 补齐（零 Warning）", cue: CUE_LOC, color: COLORS.crimson },
  { num: "04", title: "维表关联防爆", fix: 'merge(..., how="left", validate="many_to_one")', cue: CUE_MERGE, color: COLORS.emerald },
];

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();

  let visibleLines = 3;
  if (frame >= CUE_LOC) visibleLines = 7;
  if (frame >= CUE_MERGE) visibleLines = 13;

  let activeLines: number[] = [];
  if (frame >= CUE_MERGE) activeLines = [9, 10, 11, 12, 13];
  else if (frame >= CUE_LOC) activeLines = [5, 6, 7];
  else if (frame >= CUE_DROPNA) activeLines = [3];
  else if (frame >= CUE_DEDUP) activeLines = [1, 2];

  const accent =
    frame >= CUE_MERGE
      ? COLORS.emerald
      : frame >= CUE_LOC
      ? COLORS.crimson
      : frame >= CUE_DROPNA
      ? COLORS.amber
      : COLORS.cyan;

  return (
    <SceneLayout
      accent={accent}
      badge="02 / CLEAN & SAFE MERGE"
      title={
        <>
          脏数据清洗与防爆关联：<span style={{ color: COLORS.crimson }}>.loc 纠偏</span> +{" "}
          <span style={{ color: COLORS.emerald }}>validate 锁死</span>
        </>
      }
      subtitle="去重 → 删关键空行 → 单步 .loc 修异常值 → many_to_one 防笛卡尔积"
    >
      {/* Left Visual: 4-Item Dirty Data Checklist */}
      <div style={{ flex: 0.96, display: "flex", flexDirection: "column", gap: 14, justifyContent: "center" }}>
        {CHECKLIST.map((item, idx) => {
          const active = frame >= item.cue;
          const nextCue = idx < CHECKLIST.length - 1 ? CHECKLIST[idx + 1].cue : 9999;
          const isCurrent = active && frame < nextCue;

          return (
            <div
              key={item.num}
              style={{
                borderRadius: 18,
                padding: "16px 20px",
                background: isCurrent ? `${item.color}1c` : COLORS.card,
                border: `2px solid ${isCurrent ? item.color : active ? `${item.color}66` : COLORS.cardBorder}`,
                opacity: active ? 1 : 0.42,
                display: "flex",
                alignItems: "center",
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 12,
                  background: active ? `${item.color}26` : "rgba(15,23,42,0.8)",
                  border: `1.5px solid ${item.color}`,
                  fontFamily: MONO_FAMILY,
                  fontSize: 20,
                  fontWeight: 900,
                  color: item.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {active ? "✓" : item.num}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ fontFamily: FONT_FAMILY, fontSize: 21, fontWeight: 900, color: item.color }}>
                  {item.title}
                </div>
                <div style={{ fontFamily: MONO_FAMILY, fontSize: 16, fontWeight: 700, color: COLORS.text }}>
                  {item.fix}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Right CodeWindow */}
      <div style={{ flex: 1.04, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <CodeWindow
          title="02_clean_and_merge.py"
          badge={frame >= CUE_MERGE ? "validate='many_to_one'" : "Data Cleaning"}
          badgeColor={accent}
          lines={CODE_LINES}
          visibleLines={visibleLines}
          activeLines={activeLines}
          accentColor={accent}
          fontSize={18}
          lineHeight={1.5}
          output={
            frame >= CUE_MERGE
              ? ["OK! 去重+纠偏+左连接通过 many_to_one 校验，行数零膨胀"]
              : frame >= CUE_LOC
              ? ["Fixed 14 negative amounts via single-step .loc (0 warnings)"]
              : undefined
          }
        />
      </div>
    </SceneLayout>
  );
};
