export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[50vh] flex-col items-center justify-center gap-md text-center"
    >
      <span
        aria-hidden="true"
        className="size-10 animate-spin rounded-full border-4 border-line border-t-win-orange"
      />
      <p className="text-body font-medium text-ink">Cargando contenido...</p>
      <p className="text-meta text-ink-muted">Un momento por favor.</p>
    </div>
  );
}
