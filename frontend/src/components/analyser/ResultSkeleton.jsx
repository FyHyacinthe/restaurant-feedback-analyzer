import Skeleton from '../ui/Skeleton';

export default function ResultSkeleton() {
  return (
    <div role="status" aria-label="Analyse en cours" className="space-y-4">
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="flex items-center gap-4 border-b border-line p-4 md:p-5">
          <Skeleton className="h-10 w-10" />
          <div className="space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-7 w-32" />
          </div>
          <Skeleton className="ml-auto h-10 w-16" />
        </div>
        <div className="space-y-3 p-4 md:p-5">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
      </div>
      <div className="space-y-3 rounded-lg border border-line bg-surface p-4 md:p-5">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-20 w-full" />
      </div>
    </div>
  );
}
