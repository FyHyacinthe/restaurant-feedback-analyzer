import Skeleton from '../ui/Skeleton';

export default function ReviewsSkeleton() {
  return (
    <div role="status" aria-label="Chargement des avis" className="space-y-3">
      <Skeleton className="h-4 w-40" />
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full" />
      ))}
    </div>
  );
}
