type PaceMarkProps = {
  className?: string;
  decorative?: boolean;
};

export function PaceMark({
  className,
  decorative = true,
}: PaceMarkProps) {
  return (
    <svg
      aria-hidden={decorative}
      className={className}
      role={decorative ? undefined : "img"}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="18"
        className="pace-mark-bg"
      />
      <path
        d="M23 46V18H34.7C42.5 18 48 23.6 48 31.1C48 38.6 42.5 44 34.7 44H23"
        className="pace-mark-stroke"
        strokeWidth="5.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="36.4" cy="31.1" r="4" className="pace-mark-dot" />
    </svg>
  );
}
