export default function AuthLoading() {
  return (
    <div role="status" className="flex items-center justify-center gap-3 p-6">
      <div
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent"
      />

      <span className="text-sm">Checking session...</span>
    </div>
  );
}
