import type { SVGProps } from "react";

/** The CosmicIgloo mark: a small block igloo with a lit door, under one bright star. */
export function IglooMark({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M3.6 25.1C3.6 18.3 9.1 12.75 16 12.75s12.4 5.55 12.4 12.35"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M1.6 25.1h28.8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <g
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.42"
      >
        <path d="M9.5 16.9c4.2-1.45 8.8-1.45 13 0" />
        <path d="M6.6 20.9c5.9-1.95 12.9-1.95 18.8 0" />
        <path d="M12.4 14.85v1.65M19.6 14.85v1.65" />
        <path d="M9.85 18.15v1.95M22.15 18.15v1.95" />
      </g>
      <path
        d="M12.4 25.1v-3.95a3.6 3.6 0 0 1 7.2 0v3.95Z"
        fill="#cf7527"
      />
      <path
        d="M16 2.5c.42 2.1 1.28 2.96 3.38 3.38-2.1.42-2.96 1.28-3.38 3.38-.42-2.1-1.28-2.96-3.38-3.38 2.1-.42 2.96-1.28 3.38-3.38Z"
        fill="currentColor"
      />
    </svg>
  );
}
