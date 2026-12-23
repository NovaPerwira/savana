"use client";

/** Shown when the CMS API cannot be reached: page content only lives in the CMS. */
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-surface-variant px-page text-center">
      <h1 className="font-display text-headline-md text-on-surface">We&apos;ll be right back</h1>
      <p className="max-w-[480px] font-sans text-base leading-6 text-on-surface-variant">
        The page content could not be loaded. Please try again in a moment.
      </p>
      <button
        type="button"
        onClick={reset}
        className="cursor-pointer rounded-button border border-primary px-6 py-3 font-sans font-medium text-primary hover:bg-primary/10"
      >
        Try again
      </button>
    </main>
  );
}
