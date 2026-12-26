import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function StrokeIcon({
  children,
  strokeWidth = 1.7,
  ...props
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M4.5 12h15" />
      <path d="m13.5 6 6 6-6 6" />
    </StrokeIcon>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M19.5 12h-15" />
      <path d="m10.5 6-6 6 6 6" />
    </StrokeIcon>
  );
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M7 17 17 7" />
      <path d="M8.5 7H17v8.5" />
    </StrokeIcon>
  );
}

export function ChevronUpIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m6 14.5 6-6 6 6" />
    </StrokeIcon>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m6 9.5 6 6 6-6" />
    </StrokeIcon>
  );
}

export function GithubIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.26 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function SparkleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 1.8c.55 5.43 4.77 9.65 10.2 10.2-5.43.55-9.65 4.77-10.2 10.2C11.45 16.77 7.23 12.55 1.8 12 7.23 11.45 11.45 7.23 12 1.8Z" />
    </svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.75a4 4 0 0 1 8 0v2.75" />
      <path d="M12 14.5v2.5" />
    </StrokeIcon>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 2.75 20 6v5.5c0 4.7-3.2 8.1-8 9.75-4.8-1.65-8-5.05-8-9.75V6l8-3.25Z" />
      <path d="m8.75 12 2.2 2.2 4.3-4.5" />
    </StrokeIcon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </StrokeIcon>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 5v14M5 12h14" />
    </StrokeIcon>
  );
}

export function XIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </StrokeIcon>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M4 20h4.2L19 9.2a2.1 2.1 0 0 0 0-3L17.8 5a2.1 2.1 0 0 0-3 0L4 15.8V20Z" />
      <path d="m13.5 6.5 4 4" />
    </StrokeIcon>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M4.5 7h15" />
      <path d="M9.5 7V4.75h5V7" />
      <path d="M6.5 7l.8 12.25h9.4L17.5 7" />
      <path d="M10 11v4.5M14 11v4.5" />
    </StrokeIcon>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M20 7v4.5h-4.5" />
      <path d="M18.6 16.2A8 8 0 1 1 20 11.5" />
    </StrokeIcon>
  );
}

export function UploadIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 16V4.5" />
      <path d="m7.5 9 4.5-4.5L16.5 9" />
      <path d="M4.5 15.5v2.75A2.25 2.25 0 0 0 6.75 20.5h10.5a2.25 2.25 0 0 0 2.25-2.25V15.5" />
    </StrokeIcon>
  );
}

export function ImageIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="m4.5 17 4.5-4.25 3.5 3.25 2.5-2.25 4.5 4.25" />
    </StrokeIcon>
  );
}

export function EyeIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M2.75 12S6.2 5.75 12 5.75 21.25 12 21.25 12 17.8 18.25 12 18.25 2.75 12 2.75 12Z" />
      <circle cx="12" cy="12" r="3" />
    </StrokeIcon>
  );
}

export function EyeOffIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M4 4l16 16" />
      <path d="M9.9 5.95A9.8 9.8 0 0 1 12 5.75c5.8 0 9.25 6.25 9.25 6.25a16.6 16.6 0 0 1-2.55 3.4M6.35 7.1C4.1 8.85 2.75 12 2.75 12S6.2 18.25 12 18.25c1.3 0 2.5-.3 3.6-.78" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </StrokeIcon>
  );
}

export function LogOutIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M9.5 4.5h-3A2 2 0 0 0 4.5 6.5v11a2 2 0 0 0 2 2h3" />
      <path d="M15.5 8 19.5 12l-4 4" />
      <path d="M19.5 12h-10" />
    </StrokeIcon>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M12 3.75 21.25 19.5H2.75L12 3.75Z" />
      <path d="M12 9.75v4.25M12 16.9v.1" />
    </StrokeIcon>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.25M12 7.75v.1" />
    </StrokeIcon>
  );
}

export function GlobeIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 12h17" />
      <path d="M12 3c2.4 2.35 3.75 5.45 3.75 9S14.4 18.65 12 21c-2.4-2.35-3.75-5.45-3.75-9S9.6 5.35 12 3Z" />
    </StrokeIcon>
  );
}

export function WrenchIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M14.5 6.25a4.25 4.25 0 0 0-5.6 5.35L3.75 16.75a1.9 1.9 0 0 0 0 2.7l.8.8a1.9 1.9 0 0 0 2.7 0l5.15-5.15a4.25 4.25 0 0 0 5.35-5.6l-2.6 2.6-2.55-.6-.6-2.55 2.5-2.6Z" />
    </StrokeIcon>
  );
}

export function DoorIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="M5 20.5h14" />
      <path d="M7.5 20.5V6.75L12 3.5l4.5 3.25V20.5" />
      <path d="M12 20.5v-6.25" />
      <circle cx="13.7" cy="13.3" r=".55" fill="currentColor" stroke="none" />
    </StrokeIcon>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <path d="m3.5 11 8.5-7 8.5 7" />
      <path d="M5.75 9.5v10.25h12.5V9.5" />
      <path d="M10 19.75v-5.5h4v5.5" />
    </StrokeIcon>
  );
}

export function CpuIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" />
      <path d="M9.5 1.75v2M14.5 1.75v2M9.5 20.25v2M14.5 20.25v2M1.75 9.5h2M1.75 14.5h2M20.25 9.5h2M20.25 14.5h2" />
    </StrokeIcon>
  );
}

export function OrbitIcon(props: IconProps) {
  return (
    <StrokeIcon {...props}>
      <circle cx="12" cy="12" r="3" />
      <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-28 12 12)" />
      <circle cx="19.6" cy="5.9" r="1.25" fill="currentColor" stroke="none" />
    </StrokeIcon>
  );
}
