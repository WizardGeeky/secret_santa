import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "8px",
          background:
            "radial-gradient(circle at 30% 20%, #3b1c6d 0%, #241044 58%, #120624 100%)",
          border: "1px solid rgba(234,203,131,0.5)",
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2.2l1.65 4.2L17.9 8l-4.25 1.6L12 13.8l-1.65-4.2L6.1 8l4.25-1.6L12 2.2z"
            fill="#EACB83"
          />
          <circle cx="12" cy="17.5" r="4.1" stroke="#F47B32" strokeWidth="2.1" />
          <path
            d="M10.2 13.6h3.6"
            stroke="#EACB83"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
