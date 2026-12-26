import { CoverImage } from "@/components/cover-image";
import {
  isValidCoverImage,
  type Project,
} from "@/lib/project-schema";

interface Palette {
  bg: string;
  ink: string;
  accent: string;
  soft: string;
}

const PALETTES: Palette[] = [
  { bg: "#1b4a66", ink: "#f4f7f8", accent: "#f2b65a", soft: "#26607f" },
  { bg: "#e4f1ea", ink: "#0f3d2e", accent: "#d98324", soft: "#cde3d7" },
  { bg: "#f2e7d5", ink: "#2a2218", accent: "#0a8052", soft: "#e4d1b2" },
  { bg: "#0f6b4a", ink: "#f1f7f3", accent: "#f5c15a", soft: "#0b553b" },
];

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 2246822507);
  hash ^= hash >>> 13;
  return hash >>> 0;
}

/**
 * A small flat print that stands in when a project has no cover image:
 * a doorway arch, a low hill, and a big accent sun, in one of four palettes.
 */
function GenerativeCover({
  palette,
  index,
  showLabel,
}: {
  palette: Palette;
  index: number;
  showLabel: boolean;
}) {
  return (
    <div className="absolute inset-0" style={{ backgroundColor: palette.bg }}>
      <svg
        viewBox="0 0 640 360"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        aria-hidden="true"
      >
        {/* Registration marks */}
        <g
          stroke={palette.ink}
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.45"
        >
          <path d="M30 34h28" />
          <path d="M30 44h15" />
          <path d="M610 326h-28" />
          <path d="M610 316h-15" />
        </g>

        {/* Sun */}
        <circle
          cx="468"
          cy="148"
          r="140"
          fill="none"
          stroke={palette.ink}
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeDasharray="2 9"
        />
        <circle cx="468" cy="148" r="112" fill={palette.accent} />

        {/* Stars and dots */}
        <g fill={palette.ink}>
          <circle cx="330" cy="60" r="3" opacity="0.6" />
          <circle cx="96" cy="118" r="2.4" opacity="0.5" />
          <circle cx="588" cy="52" r="2.6" opacity="0.55" />
          <circle cx="296" cy="146" r="2" opacity="0.4" />
          <circle cx="250" cy="58" r="1.8" opacity="0.45" />
        </g>
        <g
          stroke={palette.ink}
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.6"
        >
          <path d="M300 92v12M294 98h12" />
          <path d="M72 70v10M67 75h10" />
          <path d="M588 148v10M583 153h10" />
        </g>

        {/* Hill */}
        <path
          d="M0 288C120 252 220 276 330 280C440 284 540 250 640 274V360H0Z"
          fill={palette.soft}
        />

        {/* Light spilling from the doorway */}
        <path
          d="M170 296H238L260 334H148Z"
          fill={palette.accent}
          opacity="0.6"
        />

        {/* Doorway arch */}
        <path
          d="M146 296V222A58 58 0 0 1 262 222V296Z"
          fill={palette.ink}
        />
        <path
          d="M170 296V230A34 34 0 0 1 238 230V296Z"
          fill={palette.accent}
        />
        <path
          d="M184 296V234A20 20 0 0 1 224 234V296"
          fill="none"
          stroke={palette.bg}
          strokeOpacity="0.5"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Snow under the arch */}
        <path
          d="M108 304C140 292 178 296 204 298C232 300 268 292 304 304"
          fill="none"
          stroke={palette.ink}
          strokeOpacity="0.35"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {showLabel ? (
        <span
          className="absolute bottom-3.5 left-4 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.04em]"
          style={{
            color: palette.ink,
            backgroundColor: palette.bg,
            border: `1px solid ${palette.ink}33`,
          }}
        >
          No. {String(index + 1).padStart(2, "0")}
        </span>
      ) : null}
    </div>
  );
}

export function ProjectCover({
  project,
  index,
  className = "",
  showLabel = true,
}: {
  project: Project;
  index: number;
  className?: string;
  showLabel?: boolean;
}) {
  const coverSrc =
    project.coverImage && isValidCoverImage(project.coverImage)
      ? project.coverImage
      : null;
  const hasCover = coverSrc !== null;
  const palette =
    PALETTES[hashString(project.slug || project.title) % PALETTES.length];

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      {/* Always painted underneath so a missing or broken cover degrades gracefully. */}
      <div aria-hidden={hasCover ? true : undefined}>
        <GenerativeCover
          palette={palette}
          index={index}
          showLabel={showLabel}
        />
      </div>
      {coverSrc ? <CoverImage src={coverSrc} /> : null}
    </div>
  );
}
