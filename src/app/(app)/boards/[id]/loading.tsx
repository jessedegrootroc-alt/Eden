export default function Loading() {
  return (
    <div className="flex gap-4" aria-label="Laden">
      {[0, 1, 2].map((i) => <div key={i} className="skeleton h-96 w-72 shrink-0 rounded-card" />)}
    </div>
  );
}
