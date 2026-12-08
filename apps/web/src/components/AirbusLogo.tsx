import "./AirbusLogo.css";

/** Placeholder Airbus mark — replace `public/airbus-logo.svg` with the official asset. */
export function AirbusLogo({
  variant = "full",
  className = "",
}: {
  variant?: "full" | "mark";
  className?: string;
}) {
  return (
    <div className={`airbus-logo airbus-logo--${variant} ${className}`.trim()}>
      <svg
        viewBox="0 0 160 36"
        role="img"
        aria-label="Airbus"
        className="airbus-logo__svg"
      >
        <rect
          x="0"
          y="4"
          width="28"
          height="28"
          rx="4"
          fill="currentColor"
          opacity="0.95"
        />
        <path
          d="M6 24 L14 10 L22 24 Z"
          fill="var(--awp-blue-light)"
        />
        {variant === "full" && (
          <text
            x="40"
            y="25"
            fill="currentColor"
            fontFamily="var(--awp-font-display)"
            fontSize="22"
            fontWeight="700"
          >
            AIRBUS
          </text>
        )}
      </svg>
    </div>
  );
}
