import React from "react";

export const ColorGrade: React.FC = () => {
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 40,
          background:
            "radial-gradient(ellipse at center, transparent 58%, rgba(2, 6, 14, 0.58) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 41,
          background:
            "linear-gradient(180deg, rgba(56,189,248,0.03) 0%, transparent 18%, transparent 82%, rgba(2,6,14,0.35) 100%)",
        }}
      />
    </>
  );
};
