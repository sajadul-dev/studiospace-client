import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function StudioCardSkeleton() {
  return (
    <Card className="h-full flex flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card p-0 ring-0">
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <Skeleton className="h-6 w-3/4 rounded-md" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
        <Skeleton className="mt-2.5 h-4 w-1/2 rounded-md" />
        <div className="mt-auto flex items-center justify-between border-t border-border/80 pt-4 mt-5">
          <Skeleton className="h-7 w-20 rounded-md" />
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
      </div>
    </Card>
  );
}
