import React from "react";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";

export interface CodeWindowProps {
  title: string;
  badge?: string;
  badgeColor?: string;
  lines: string[];
  visibleLines?: number; // progressive line-by-line reveal
  activeLines?: number[]; // 1-indexed
  output?: string[];
  accentColor?: string;
  fontSize?: number;
  lineHeight?: number;
  /** Automatically shrink fontSize slightly when long lines risk horizontal overflow */
  autoFit?: boolean;
  style?: React.CSSProperties;
}

const PY_KEYWORDS = new Set([
  "import",
  "as",
  "from",
  "for",
  "in",
  "def",
  "return",
  "print",
  "sum",
  "range",
  "True",
  "False",
  "None",
  "lambda",
]);

const DATA_VARS = new Set([
  "np",
  "pd",
  "df",
  "sub",
  "g",
  "s",
  "wide",
  "corr",
  "strat_ret",
  "net_ret",
  "equity",
  "peak",
  "dd",
  "max_dd",
  "sharpe",
  "turnover",
]);

function visualLineLength(line: string): number {
  let len = 0;
  for (const ch of line) {
    len += /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch) ? 1.85 : 1.0;
  }
  return len;
}

function renderHighlightedLine(line: string): React.ReactNode {
  const commentIdx = line.indexOf("#");
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : "";

  const tokens = codePart.split(
    /(\b(?:import|as|from|for|in|def|return|print|sum|range|True|False|None|lambda|np|pd|df|sub|g|s|wide|corr|strat_ret|net_ret|equity|peak|dd|max_dd|sharpe|turnover)\b|\.[a-zA-Z_]\w*|\d+(?:\.\d+)?|"[^"]*"|'[^']*')/g
  );

  return (
    <>
      {tokens.map((tok, i) => {
        if (!tok) return null;
        if (PY_KEYWORDS.has(tok)) {
          return (
            <span key={i} style={{ color: "#c084fc", fontWeight: 700 }}>
              {tok}
            </span>
          );
        }
        if (DATA_VARS.has(tok)) {
          return (
            <span key={i} style={{ color: COLORS.emerald, fontWeight: 800 }}>
              {tok}
            </span>
          );
        }
        if (tok.startsWith(".")) {
          return (
            <span key={i} style={{ color: COLORS.cyan, fontWeight: 700 }}>
              {tok}
            </span>
          );
        }
        if (/^\d+(\.\d+)?$/.test(tok)) {
          return (
            <span key={i} style={{ color: COLORS.amber, fontWeight: 700 }}>
              {tok}
            </span>
          );
        }
        if (tok.startsWith('"') || tok.startsWith("'")) {
          return (
            <span key={i} style={{ color: "#86efac" }}>
              {tok}
            </span>
          );
        }
        return (
          <span key={i} style={{ color: "#e2e8f0" }}>
            {tok}
          </span>
        );
      })}
      {commentPart && (
        <span style={{ color: "#64748b", fontStyle: "italic", fontFamily: FONT_FAMILY }}>
          {commentPart}
        </span>
      )}
    </>
  );
}

export const CodeWindow: React.FC<CodeWindowProps> = ({
  title,
  badge,
  badgeColor = COLORS.cyan,
  lines,
  visibleLines,
  activeLines = [],
  output,
  accentColor = COLORS.cyan,
  fontSize = 24,
  lineHeight = 1.62,
  autoFit = true,
  style,
}) => {
  const hasSpotlight = activeLines.length > 0;
  const maxVisualLen = lines.reduce((m, l) => Math.max(m, visualLineLength(l)), 0);
  const effectiveFontSize =
    autoFit && maxVisualLen > 48
      ? Math.max(15, Math.floor(fontSize * Math.min(1, 52 / maxVisualLen)))
      : fontSize;

  return (
    <div
      style={{
        borderRadius: 22,
        background: "#0b1120",
        border: `1.5px solid rgba(148, 163, 184, 0.28)`,
        boxShadow: "0 20px 54px rgba(0, 0, 0, 0.58)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      {/* IDE Window Header */}
      <div
        style={{
          height: 50,
          background: "#111a2e",
          borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#ff5f57" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#febc2e" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#28c840" }} />
          <span
            style={{
              marginLeft: 14,
              fontFamily: MONO_FAMILY,
              fontSize: 19,
              fontWeight: 700,
              color: "#cbd5e1",
            }}
          >
            {title}
          </span>
        </div>
        {badge && (
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 16,
              fontWeight: 800,
              color: badgeColor,
              background: `${badgeColor}1a`,
              border: `1px solid ${badgeColor}55`,
              borderRadius: 999,
              padding: "3px 12px",
              whiteSpace: "nowrap",
            }}
          >
            {badge}
          </div>
        )}
      </div>

      {/* Code Lines */}
      <div
        style={{
          padding: "18px 0",
          fontFamily: MONO_FAMILY,
          fontSize: effectiveFontSize,
          lineHeight,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {lines.map((line, idx) => {
          const lineNo = idx + 1;
          if (visibleLines !== undefined && lineNo > visibleLines) {
            return null;
          }
          const isActive = activeLines.includes(lineNo);
          const dimmed = hasSpotlight && !isActive && line.trim() !== "";
          return (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "2px 24px 2px 18px",
                background: isActive ? `${accentColor}1c` : "transparent",
                borderLeft: isActive ? `4px solid ${accentColor}` : "4px solid transparent",
                opacity: dimmed ? 0.42 : 1,
                whiteSpace: "pre",
              }}
            >
              <span
                style={{
                  width: 34,
                  color: isActive ? accentColor : "#475569",
                  fontSize: Math.max(14, effectiveFontSize - 4),
                  userSelect: "none",
                  textAlign: "right",
                  marginRight: 18,
                  flexShrink: 0,
                  fontWeight: isActive ? 800 : 500,
                }}
              >
                {lineNo}
              </span>
              <span>{line === "" ? " " : renderHighlightedLine(line)}</span>
            </div>
          );
        })}
      </div>

      {/* Optional Terminal Output */}
      {output && output.length > 0 && (
        <div
          style={{
            borderTop: "1px solid rgba(148, 163, 184, 0.18)",
            background: "#060b14",
            padding: "12px 22px",
            fontFamily: MONO_FAMILY,
            fontSize: Math.max(16, effectiveFontSize - 2),
            lineHeight: 1.5,
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          {output.map((line, i) => (
            <div key={i} style={{ color: COLORS.emerald, whiteSpace: "pre", fontWeight: 700 }}>
              <span style={{ color: "#64748b", marginRight: 10 }}>❯</span>
              {line}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
