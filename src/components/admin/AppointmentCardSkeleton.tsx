export default function AppointmentCardSkeleton() {
  return (
    <div className="rounded-3xl border border-white/[0.06] bg-white/[0.03] p-5 animate-pulse">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl bg-white/[0.06]" />
          <div className="space-y-2">
            <div className="h-4 w-14 rounded bg-white/[0.08]" />
            <div className="h-2.5 w-16 rounded bg-white/[0.05]" />
          </div>
        </div>
        <div className="h-6 w-20 rounded-full bg-white/[0.06]" />
      </div>

      <div className="space-y-3 rounded-2xl bg-black/10 border border-white/[0.05] p-3.5 mb-4">
        <div className="h-3.5 w-2/3 rounded bg-white/[0.07]" />
        <div className="h-3.5 w-1/2 rounded bg-white/[0.07]" />
        <div className="h-3.5 w-3/5 rounded bg-white/[0.07]" />
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-12 rounded-2xl bg-white/[0.05]" />
        ))}
      </div>
    </div>
  );
}
