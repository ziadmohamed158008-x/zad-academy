import { cn } from "@/lib/utils";

export function Skeleton({ className = "" }) {
  return <div className={cn("skeleton rounded-xl", className)} />;
}

export function SkeletonCard({ lines = 3, className = "" }) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card/60 p-4", className)}>
      <Skeleton className="h-4 w-1/3" />
      <div className="mt-3 space-y-2">
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} className={`h-3 ${i % 2 ? "w-4/5" : "w-full"}`} />
        ))}
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 4, className = "" }) {
  return (
    <div className={cn("grid gap-3 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} lines={2} />
      ))}
    </div>
  );
}