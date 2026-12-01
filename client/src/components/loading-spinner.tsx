interface LoadingSpinnerProps {
  size?: "xs" | "sm" | "md" | "lg";
  variant?: "surface" | "inverted" | "danger";
  label?: string;
  decorative?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<LoadingSpinnerProps["size"]>, string> = {
  xs: "w-3.5 h-3.5",
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-10 h-10",
};

/**
 * Theme-aware loading spinner with distinct visual designs for Day and Night (AMOLED) modes:
 * - Day mode (`dark:hidden`): Crisp Swiss daylight ring with charcoal/sky-blue dual arcs.
 * - Night mode (`hidden dark:inline-flex`): Luminous AMOLED cyan orbital ring with counter-rotating inner arc.
 */
export function LoadingSpinner({
  size = "sm",
  variant = "surface",
  label = "Loading",
  decorative = false,
  className = "",
}: LoadingSpinnerProps) {
  const dim = SIZE_CLASSES[size];

  const dayColors =
    variant === "inverted"
      ? {
          track: "text-white/25",
          primary: "text-white",
          accent: "text-sky-300",
        }
      : variant === "danger"
        ? {
            track: "text-white/25",
            primary: "text-white",
            accent: "text-rose-200",
          }
        : {
            track: "text-gray-200",
            primary: "text-gray-900",
            accent: "text-sky-500",
          };

  const nightColors =
    variant === "inverted"
      ? {
          track: "text-gray-900/20",
          outer: "text-gray-900",
          inner: "text-sky-600",
          dot: "bg-gray-900",
        }
      : variant === "danger"
        ? {
            track: "text-white/25",
            outer: "text-white",
            inner: "text-rose-200",
            dot: "bg-white",
          }
        : {
            track: "text-neutral-800",
            outer: "text-sky-400",
            inner: "text-white",
            dot: "bg-sky-400",
          };

  const a11yProps = decorative
    ? { "aria-hidden": true as const }
    : { role: "status" as const, "aria-label": label };

  return (
    <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} {...a11yProps}>
      {/* Day Theme Spinner: Crisp daylight studio ring */}
      <span className={`relative inline-flex items-center justify-center dark:hidden ${dim}`}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-full h-full animate-spin"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9.5"
            stroke="currentColor"
            strokeWidth="2.5"
            className={dayColors.track}
          />
          <path
            d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5"
            stroke="currentColor"
            strokeWidth="2.75"
            strokeLinecap="round"
            className={dayColors.primary}
          />
          <path
            d="M12 21.5a9.5 9.5 0 0 1-8.23-4.75"
            stroke="currentColor"
            strokeWidth="2.75"
            strokeLinecap="round"
            className={dayColors.accent}
          />
        </svg>
      </span>

      {/* Night Theme Spinner: AMOLED dual-orbit cyan & white ring */}
      <span
        className={`relative hidden dark:inline-flex items-center justify-center ${dim} ${
          variant === "surface" ? "drop-shadow-[0_0_6px_rgba(56,189,248,0.45)]" : ""
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-full h-full animate-spin"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9.5"
            stroke="currentColor"
            strokeWidth="2.25"
            className={nightColors.track}
          />
          <path
            d="M12 2.5a9.5 9.5 0 0 1 9.5 9.5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className={nightColors.outer}
          />
        </svg>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="absolute inset-0 w-full h-full animate-spin-reverse"
          aria-hidden="true"
        >
          <path
            d="M12 18a6 6 0 0 1-5.2-3"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            className={nightColors.inner}
          />
        </svg>
        {size === "lg" && (
          <span
            className={`absolute w-1.5 h-1.5 rounded-full animate-pulse ${nightColors.dot}`}
            aria-hidden="true"
          />
        )}
      </span>

      {!decorative && <span className="sr-only">{label}</span>}
    </span>
  );
}

interface PageLoaderProps {
  label?: string;
  fullHeight?: boolean;
  className?: string;
}

/**
 * Centered section/page loader card styled separately for Day and Night (AMOLED) themes.
 */
export function PageLoader({
  label = "Loading…",
  fullHeight = false,
  className = "",
}: PageLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-center ${
        fullHeight ? "min-h-[55vh]" : "py-6"
      } ${className}`}
    >
      <div className="inline-flex items-center gap-3.5 px-5 py-3 rounded-2xl bg-white border border-gray-100 shadow-sm dark:bg-black dark:border-neutral-800 dark:shadow-[0_0_24px_rgba(56,189,248,0.08)]">
        <LoadingSpinner size="md" variant="surface" decorative />
        <span className="text-xs font-semibold tracking-tight text-gray-700 dark:text-neutral-200">
          {label}
        </span>
      </div>
    </div>
  );
}
