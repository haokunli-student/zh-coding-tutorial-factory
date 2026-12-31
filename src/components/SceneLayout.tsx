import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS, FONT_FAMILY, MONO_FAMILY } from "../theme";
import { Backdrop } from "./Backdrop";

export interface SceneLayoutProps {
  accent: string;
  title: React.ReactNode;
  subtitle: string;
  badge: string;
  badgeColor?: string;
  /** Minimum 185px to guarantee clearance above bottom KineticCaptions */
  contentBottom?: number;
  contentTop?: number;
  children: React.ReactNode;
}

export const SceneLayout: React.FC<SceneLayoutProps> = ({
  accent,
  title,
  subtitle,
  badge,
  badgeColor,
  contentBottom = 185,
  contentTop = 222,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140 } });
  const headerY = interpolate(enter, [0, 1], [-18, 0]);
  const safeBottom = Math.max(185, contentBottom);
  const pillColor = badgeColor ?? accent;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <Backdrop accent={accent} />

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
          gap: 24,
          transform: `translateY(${headerY}px)`,
          opacity: enter,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 44,
              fontWeight: 900,
              color: COLORS.text,
              letterSpacing: -0.5,
              whiteSpace: "nowrap",
            }}
          >
            {title}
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
            {subtitle}
          </div>
        </div>
        <div
          style={{
            fontFamily: MONO_FAMILY,
            fontSize: 20,
            fontWeight: 800,
            color: pillColor,
            padding: "8px 18px",
            borderRadius: 12,
            background: `${pillColor}1f`,
            border: `1.5px solid ${pillColor}66`,
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          {badge}
        </div>
      </div>

      {/* Caption-Safe Main Content Region */}
      <div
        style={{
          position: "absolute",
          top: contentTop,
          left: 72,
          right: 72,
          bottom: safeBottom,
          display: "flex",
          gap: 36,
          alignItems: "stretch",
        }}
      >
        {children}
      </div>
    </div>
  );
};
