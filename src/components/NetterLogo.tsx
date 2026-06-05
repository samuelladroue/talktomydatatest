interface NetterLogoProps {
  size?: number;          // mark side length in px
  wordmark?: boolean;     // show "Netter" text
  variant?: 'light' | 'dark';
}

/* The Netter mark — a violet rounded tile with a geometric "N" cut from it.
   Used as the assistant avatar and the sidebar brand. */
export function NetterMark({ size = 28, radius }: { size?: number; radius?: number }) {
  const r = radius ?? Math.round(size * 0.3);
  return (
    <span
      className="inline-flex items-center justify-center flex-shrink-0"
      style={{
        width: size,
        height: size,
        borderRadius: r,
        background: 'linear-gradient(160deg, #7E70EC 0%, #6D5EE6 52%, #5C4BD6 100%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 2px rgba(83,65,201,0.30)',
      }}
      aria-hidden
    >
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none">
        <path
          d="M5 19V5.5L19 18.5V5"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export default function NetterLogo({ size = 26, wordmark = true, variant = 'dark' }: NetterLogoProps) {
  const textColor = variant === 'light' ? '#F4F2FE' : 'var(--text)';
  return (
    <span className="inline-flex items-center gap-2.5">
      <NetterMark size={size} />
      {wordmark && (
        <span
          className="font-semibold"
          style={{ fontSize: size * 0.62, color: textColor, letterSpacing: '-0.03em' }}
        >
          Netter
        </span>
      )}
    </span>
  );
}
