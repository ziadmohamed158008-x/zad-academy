import { X } from "lucide-react";

export default function Modal({ open, onClose, title, description, children, footer, wide }) {
  if (!open) return null;
  return (
    <div dir="rtl" className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 md:items-center">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={onClose} />
      <div
        className={`relative my-6 w-full rounded-2xl border border-border bg-card p-5 shadow-2xl md:p-6 ${
          wide ? "max-w-3xl" : "max-w-lg"
        }`}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-heading text-lg font-extrabold">{title}</h2>
            {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
          </div>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground hover:bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[68vh] overflow-y-auto pl-0.5">{children}</div>
        {footer && <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-border pt-4">{footer}</div>}
      </div>
    </div>
  );
}