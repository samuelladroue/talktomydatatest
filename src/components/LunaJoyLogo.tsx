interface LunaJoyLogoProps {
  height?: number;
  variant?: 'dark' | 'light';
}

export default function LunaJoyLogo({ height = 22, variant = 'dark' }: LunaJoyLogoProps) {
  const textColor = variant === 'light' ? '#F1F5F9' : '#0E4D45';

  return (
    <svg
      viewBox="0 0 84 22"
      height={height}
      style={{ display: 'block' }}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Luna Joy"
    >
      {/* "LunaJ" */}
      <text
        x="0"
        y="17"
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        fontSize="16"
        fontWeight="800"
        fill={textColor}
        letterSpacing="-0.025em"
      >
        LunaJ
      </text>

      {/* Sun replacing the "o" in "Joy" */}
      <g transform="translate(60, 11)">
        {/* Sun rays */}
        <g stroke="#E89C20" strokeWidth="1.1" strokeLinecap="round" fill="none">
          <line x1="0" y1="-7.5" x2="0" y2="-10" />
          <line x1="-3" y1="-7" x2="-4" y2="-9.2" />
          <line x1="3" y1="-7" x2="4" y2="-9.2" />
          <line x1="-5.5" y1="-5" x2="-7.5" y2="-6.5" />
          <line x1="5.5" y1="-5" x2="7.5" y2="-6.5" />
          <line x1="-7" y1="-2" x2="-9.5" y2="-2.5" />
          <line x1="7" y1="-2" x2="9.5" y2="-2.5" />
        </g>
        {/* Yellow disk */}
        <circle cx="0" cy="0" r="6.5" fill="#F5BB1F" />
        {/* White overlay creating the eclipse effect */}
        <circle cx="0.5" cy="-0.5" r="4.5" fill="#FFFFFF" />
      </g>

      {/* "y" */}
      <text
        x="69"
        y="17"
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        fontSize="16"
        fontWeight="800"
        fill={textColor}
        letterSpacing="-0.025em"
      >
        y
      </text>
    </svg>
  );
}
