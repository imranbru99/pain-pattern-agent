import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Hourmark, the clock-hour ledger";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#0e0d0b",
          color: "#f3ecdf",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "64px",
          border: "12px solid #d4894a",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 8, color: "#d4894a" }}>HOURMARK</div>
        <div style={{ fontSize: 64, marginTop: 18, lineHeight: 1.05 }}>The hour with the highest average</div>
        <div style={{ fontSize: 28, marginTop: 28 }}>Morning · Afternoon · Evening · Night</div>
      </div>
    ),
    size,
  );
}
