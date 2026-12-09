export function HomeCardSkeleton() {
  return (
    <div className="bg-surface border border-divider rounded-2xl p-5 space-y-4 animate-pulse">
      <div className="h-4 w-32 bg-divider rounded-lg" />
      <div className="h-12 w-full bg-page-bg rounded-xl" />
      <div className="h-12 w-full bg-page-bg rounded-xl" />
      <div className="h-14 w-full bg-amber/30 rounded-2xl" />
    </div>
  );
}

export function RideListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="bg-surface rounded-2xl p-4 border border-divider animate-pulse space-y-3"
        >
          <div className="flex justify-between items-center">
            <div className="h-4 w-40 bg-divider rounded-lg" />
            <div className="h-6 w-20 bg-divider rounded-full" />
          </div>
          <div className="h-3.5 w-52 bg-page-bg rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="bg-surface rounded-3xl p-6 border border-divider animate-pulse space-y-5">
      <div className="flex flex-col items-center gap-3">
        <div className="w-20 h-20 rounded-full bg-divider" />
        <div className="h-5 w-36 bg-divider rounded-lg" />
        <div className="h-4 w-48 bg-page-bg rounded-lg" />
      </div>
      <div className="space-y-3 pt-2">
        <div className="h-12 w-full bg-page-bg rounded-2xl" />
        <div className="h-12 w-full bg-page-bg rounded-2xl" />
      </div>
    </div>
  );
}
