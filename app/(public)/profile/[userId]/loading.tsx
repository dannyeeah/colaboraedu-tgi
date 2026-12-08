
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Skeleton className="mb-6 h-5 w-40" />

      <Skeleton className="mb-3 h-9 w-64" />
      <Skeleton className="mb-8 h-5 w-80 max-w-full" />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="space-y-6 rounded-xl border bg-card p-6">
          <div className="flex items-center gap-4">
            <Skeleton className="size-20 rounded-full" />

            <div className="space-y-2">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-5 w-28" />
            </div>
          </div>

          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>

        <div className="space-y-4 rounded-xl border bg-card p-6">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </div>
    </div>
  );
}
