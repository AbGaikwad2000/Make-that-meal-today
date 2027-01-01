export default function LoadingSpinner({
  label = 'Loading...',
  className = 'min-h-40',
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex w-full flex-col items-center justify-center gap-3 py-8 text-slate-500 ${className}`}
    >
      <span className="size-10 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
