import React from "react";
import { COLORS } from "../theme";

export const Backdrop: React.FC<{ accent?: string }> = ({ accent = COLORS.cyan }) => {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `radial-gradient(circle at 18% 14%, ${accent}1a 0%, transparent 46%), radial-gradient(circle at 84% 78%, ${COLORS.emerald}12 0%, transparent 44%), ${COLORS.bg}`,
        overflow: "hidden",
      }}
    >
      {/* Static engineering grid — rock-steady so focus stays on code & data */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(148, 163, 184, 0.055) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148, 163, 184, 0.055) 1px, transparent 1px)
          `,
          backgroundSize: "72px 72px",
        }}
      />
      {/* Soft top ambient rim light */}
      <div
        style={{
          position: "absolute",
          top: -190,
          left: "50%",
          width: 1400,
          height: 360,
          marginLeft: -700,
          borderRadius: "50%",
          background: accent,
          filter: "blur(165px)",
          opacity: 0.13,
        }}
      />
    </div>
  );
};
