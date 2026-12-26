interface HeroIglooProps {
  projectCount: number;
}

function Star({
  cx,
  cy,
  r,
  fill = "#f4f0e7",
  opacity = 1,
}: {
  cx: number;
  cy: number;
  r: number;
  fill?: string;
  opacity?: number;
}) {
  return (
    <path
      d={`M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`}
      fill={fill}
      opacity={opacity}
    />
  );
}

/**
 * Flat igloo illustration used on the home page: a snow-block igloo with a
 * lit doorway under a deep blue arch of night sky.
 */
export function HeroIgloo({ projectCount }: HeroIglooProps) {
  const projectLabel = `${projectCount} ${
    projectCount === 1 ? "project" : "projects"
  } on the list`;

  return (
    <div className="figure-frame aspect-[56/45] w-full">
      <svg
        viewBox="0 0 560 450"
        className="block h-full w-full"
        role="img"
        aria-label="A snow-block igloo with a warm orange doorway sits under a deep blue night sky filled with a crescent moon and a few stars."
      >
        <defs>
          <clipPath id="hero-igloo-arch">
            <path d="M0 450V280A280 280 0 0 1 560 280V450Z" />
          </clipPath>
        </defs>

        {/* Light backdrop */}
        <rect width="560" height="450" fill="#dce8e4" />

        {/* Small printed marks in the corners */}
        <Star cx={34} cy={38} r={7} fill="#1c4e64" />
        <circle cx={58} cy={26} r={2.2} fill="#cf7527" />
        <path
          d="M24 62h20M24 68h12"
          stroke="#1c4e64"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d="M506 34h28M518 42h16"
          stroke="#1c4e64"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.45"
        />
        <circle cx={502} cy={62} r={2.4} fill="#1c4e64" />
        <Star cx={530} cy={72} r={6} fill="#cf7527" />

        {/* Arch of night sky */}
        <g clipPath="url(#hero-igloo-arch)">
          <path d="M0 450V280A280 280 0 0 1 560 280V450Z" fill="#1c4e64" />

          {/* Stars */}
          <Star cx={118} cy={108} r={15} />
          <Star cx={176} cy={72} r={7} opacity={0.85} />
          <Star cx={330} cy={86} r={8} opacity={0.85} />
          <Star cx={238} cy={128} r={5} fill="#f0c48f" opacity={0.9} />
          <circle cx={92} cy={170} r={2} opacity={0.6} />
          <circle cx={210} cy={176} r={1.7} opacity={0.5} />
          <circle cx={344} cy={132} r={1.8} opacity={0.55} />
          <circle cx={372} cy={76} r={2} opacity={0.55} />
          <circle cx={182} cy={196} r={1.5} opacity={0.45} />
          <circle cx={64} cy={230} r={1.6} opacity={0.45} />

          {/* Crescent moon */}
          <circle cx={438} cy={116} r={38} fill="#e9b25f" />
          <circle cx={454} cy={103} r={32} fill="#1c4e64" />

          {/* Dotted orbit path with one small planet */}
          <circle
            cx={280}
            cy={326}
            r={214}
            fill="none"
            stroke="#f4f0e7"
            strokeOpacity="0.28"
            strokeWidth="1.4"
            strokeDasharray="1 10"
            strokeLinecap="round"
          />
          <ellipse
            cx={280}
            cy={326}
            rx={250}
            ry={82}
            transform="rotate(-17 280 326)"
            fill="none"
            stroke="#f4f0e7"
            strokeOpacity="0.16"
            strokeWidth="1.2"
          />
          <circle cx={86} cy={236} r={6} fill="#f0c48f" />

          {/* Back snow bank */}
          <path
            d="M0 386C90 368 180 376 280 378C380 380 470 366 560 386V450H0Z"
            fill="#f4f0e7"
            stroke="#16222b"
            strokeOpacity="0.3"
            strokeWidth="1.6"
          />

          {/* Warm light spilling from the doorway */}
          <path
            d="M254 380H306L328 428H232Z"
            fill="#e9b25f"
            opacity="0.85"
          />

          {/* Igloo dome */}
          <path
            d="M162 378C162 302 210 246 280 246C350 246 398 302 398 378Z"
            fill="#fbf9f4"
            stroke="#16222b"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Block seams */}
          <g
            fill="none"
            stroke="#16222b"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.5"
          >
            <path d="M170 350C210 364 350 364 390 350" />
            <path d="M180 320C215 334 345 334 380 320" />
            <path d="M198 292C225 304 335 304 362 292" />
            <path d="M224 268C245 276 315 276 336 268" />
            <path d="M210 357.5L208 378" />
            <path d="M252 361V378" />
            <path d="M308 361V378" />
            <path d="M350 357.5L352 378" />
            <path d="M234 327.5L233 357" />
            <path d="M280 330.5V361" />
            <path d="M326 327.5L327 357" />
            <path d="M252 300L251 326" />
            <path d="M308 300L309 326" />
            <path d="M280 274.5V300" />
          </g>

          {/* Entrance tunnel */}
          <path
            d="M236 378V348A44 44 0 0 1 324 348V378Z"
            fill="#fbf9f4"
            stroke="#16222b"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Lit doorway */}
          <path
            d="M254 378V352A26 26 0 0 1 306 352V378Z"
            fill="#cf7527"
            stroke="#16222b"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M263 378V354A17 17 0 0 1 297 354V378"
            fill="none"
            stroke="#f0c48f"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Snow drift in the foreground */}
          <path
            d="M0 432C100 412 190 424 280 426C372 428 460 412 560 428V450H0Z"
            fill="#fbf9f4"
            stroke="#16222b"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <g fill="#16222b" opacity="0.3">
            <circle cx={118} cy={430} r={1.8} />
            <circle cx={168} cy={438} r={1.4} />
            <circle cx={396} cy={430} r={1.8} />
            <circle cx={444} cy={438} r={1.4} />
          </g>
        </g>
      </svg>

      <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-sm backdrop-blur">
        <span className="h-1.5 w-1.5 rounded-full bg-fjord" aria-hidden="true" />
        {projectLabel}
      </span>
    </div>
  );
}
