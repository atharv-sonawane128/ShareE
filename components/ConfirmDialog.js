"use client";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Keep searching",
  onConfirm,
  onCancel,
  loading = false,
  singleButton = false,
  danger = true,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <div className="w-full max-w-sm bg-surface border border-divider rounded-3xl p-6 shadow-xl">
        {title && (
          <h3 id="dialog-title" className="text-lg font-bold text-navy mb-2">
            {title}
          </h3>
        )}
        <p className="text-sm text-grey-text leading-relaxed mb-6">{message}</p>

        {singleButton ? (
          <button
            type="button"
            onClick={onConfirm}
            className="w-full h-12 rounded-2xl bg-amber text-surface font-bold text-sm hover:brightness-95 transition"
          >
            {confirmLabel}
          </button>
        ) : (
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 h-12 rounded-2xl border-[1.5px] border-navy bg-transparent text-navy font-semibold text-sm hover:bg-navy/5 transition disabled:opacity-60"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={`flex-1 h-12 rounded-2xl font-bold text-sm transition disabled:opacity-60 ${
                danger
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-amber text-surface hover:brightness-95"
              }`}
            >
              {loading ? "Please wait..." : confirmLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
