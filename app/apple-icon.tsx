import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 32% 20%, #3b1c6d 0%, #241044 58%, #120624 100%)",
        }}
      >
        <svg width="132" height="132" viewBox="0 0 64 64" fill="none">
          <path
            d="M32 6L35.8 16.2L46 20L35.8 23.8L32 34L28.2 23.8L18 20L28.2 16.2L32 6Z"
            fill="#EACB83"
          />
          <rect x="26.5" y="33.5" width="11" height="4.5" rx="2" fill="#EACB83" />
          <circle cx="32" cy="47" r="11.5" stroke="#F47B32" strokeWidth="4" fill="#241044" />
          <circle cx="28" cy="43" r="2.4" fill="#FFF9F2" fillOpacity="0.6" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
