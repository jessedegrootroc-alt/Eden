import { cn } from "@/lib/utils";

// 4x4 grid positions (col,row) for each motif
const patterns = {
  grid: [[0,0],[1,0],[2,0],[0,1],[1,1],[0,2]],
  diamond: [[1,0],[0,1],[2,1],[1,2]],
  stairs: [[2,0],[1,1],[2,1],[0,2],[1,2],[2,2]],
  funnel: [[0,0],[1,0],[2,0],[0.5,1],[1.5,1],[1,2]],
  cluster: [[1,0],[0,1],[1,1],[2,1],[1,2]],
  line: [[0,0],[1,0],[2,0]],
} as const;

export type DotPattern = keyof typeof patterns;

export function DotIcon({
  pattern = "grid",
  className,
  color = "currentColor",
}: {
  pattern?: DotPattern;
  className?: string;
  color?: string;
}) {
  return (
    <svg aria-hidden viewBox="0 0 30 30" className={cn("size-6", className)} fill={color}>
      {patterns[pattern].map(([x, y], i) => (
        <circle key={i} cx={4 + x * 9} cy={4 + y * 9} r="3.2" />
      ))}
    </svg>
  );
}
