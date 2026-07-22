"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-surface-base">
      <div className="bg-surface-elevated border border-border-light rounded-xl p-8 max-w-md text-center">
        <div className="text-3xl mb-3 opacity-40">&#9881;</div>
        <h2 className="text-lg font-semibold mb-1">Something went wrong</h2>
        <p className="text-sm text-text-secondary mb-2">{error.message}</p>
        <button
          onClick={reset}
          className="px-4 py-2 bg-amber-500 text-white text-sm font-medium rounded-md hover:bg-amber-600 transition"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
