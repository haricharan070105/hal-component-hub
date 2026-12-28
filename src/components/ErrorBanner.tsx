interface Props {
  message: string;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, onDismiss }: Props) {
  return (
    <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-start justify-between gap-3">
      <div className="flex items-start gap-2">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-4 w-4 mt-0.5 shrink-0"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v6M12 17h.01" strokeLinecap="round" />
        </svg>
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="text-red-700 hover:text-red-900 text-xs font-medium"
          onClick={onDismiss}
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
