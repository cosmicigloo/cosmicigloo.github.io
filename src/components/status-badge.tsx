import { STATUS_META, type ProjectStatus } from "@/lib/project-schema";

const TONES: Record<ProjectStatus, { badge: string; dot: string }> = {
  live: {
    badge: "bg-[#e6f5ed] text-[#0a6b44]",
    dot: "bg-[#0a8052]",
  },
  wip: {
    badge: "bg-[#fdf1df] text-[#96580f]",
    dot: "bg-[#d98324]",
  },
  archived: {
    badge: "bg-[#eef1f4] text-[#56626d]",
    dot: "bg-[#8b96a1]",
  },
};

export function StatusBadge({
  status,
  className = "",
}: {
  status: ProjectStatus;
  className?: string;
}) {
  const tone = TONES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.72rem] font-semibold leading-normal ${tone.badge} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${tone.dot}`}
        aria-hidden="true"
      />
      {STATUS_META[status].label}
    </span>
  );
}
