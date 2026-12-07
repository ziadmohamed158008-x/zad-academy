import { motionReduced } from "@/lib/motion";
import { cn } from "@/lib/utils";

// ظهور تدريجي ناعم — بيتحول لظهور فوري لو الحركة متقفلة
export default function Reveal({ children, delay = 0, className = "", as: Tag = "div" }) {
  const reduce = motionReduced();
  return (
    <Tag
      className={cn(className, !reduce && "reveal")}
      style={reduce ? undefined : { animationDelay: `${Math.min(delay, 600)}ms` }}
    >
      {children}
    </Tag>
  );
}