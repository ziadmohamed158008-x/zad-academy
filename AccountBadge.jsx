import { Link } from "react-router-dom";
import { Image } from "@/components/ui/image";

export default function AccountBadge({ profile, to, size = 40, className = "" }) {
  const image = profile?.photo_url || profile?.avatar_look_url;
  const label = profile?.full_name || profile?.email || "حسابي";
  const initial = String(profile?.full_name || profile?.email || "ط").trim().charAt(0) || "ط";

  const inner = image ? (
    <Image src={image} alt={label} fittingType="fill" className="h-full w-full rounded-full object-cover" />
  ) : (
    <span className="text-sm font-extrabold text-primary">{initial}</span>
  );

  const shell = "grid place-items-center overflow-hidden rounded-full border border-border bg-primary/10 ring-2 ring-primary/25";

  if (!to) {
    return <span className={`${shell} ${className}`} style={{ width: size, height: size }}>{inner}</span>;
  }

  return (
    <Link
      to={to}
      title="حسابي و كود الحضور"
      className={`${shell} transition hover:ring-primary/60 ${className}`}
      style={{ width: size, height: size }}
    >
      {inner}
    </Link>
  );
}