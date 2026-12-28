import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Upload, X } from 'lucide-react';
import { formatFriendlyFirebaseError } from '../../lib/firebase';
import { uploadStorageAsset } from '../../services/portfolioService';

export const ADMIN_INPUT_CLASS =
  'w-full rounded-sm border border-[#F5F0E8]/15 bg-[#0A0A0C] px-3.5 py-2.5 text-[14px] text-[#F5F0E8] placeholder:text-[#9C9486]/65 focus:border-[#D4B47C] focus:outline-none disabled:opacity-55 disabled:cursor-not-allowed transition-colors';

export const ADMIN_LABEL_CLASS =
  'block text-[12px] font-medium tracking-[0.02em] text-[#C9C2B6] mb-1.5';

export const ADMIN_PRIMARY_BTN =
  'inline-flex items-center justify-center gap-2 rounded-sm bg-[#D4B47C] px-5 py-2.5 text-[13px] font-semibold text-[#0A0A0C] hover:bg-[#E5CCA0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap';

export const ADMIN_SECONDARY_BTN =
  'inline-flex items-center justify-center gap-2 rounded-sm border border-[#F5F0E8]/18 bg-[#F5F0E8]/[0.02] px-4 py-2.5 text-[13px] font-medium text-[#F5F0E8] hover:border-[#D4B47C]/60 hover:text-[#D4B47C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap';

export const ADMIN_DANGER_BTN =
  'inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#E5A09B]/35 bg-[#E5A09B]/10 px-3.5 py-2 text-[12.5px] font-medium text-[#E5A09B] hover:border-[#E5A09B]/70 hover:bg-[#E5A09B]/20 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap';

export interface StatusState {
  type: 'success' | 'error';
  message: string;
}

export function StatusBanner({
  status,
  onDismiss,
}: {
  status: StatusState | null;
  onDismiss: () => void;
}) {
  if (!status) return null;
  const isError = status.type === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-sm border px-4 py-3 text-[13px] leading-relaxed ${
        isError
          ? 'border-[#E5A09B]/35 bg-[#E5A09B]/10 text-[#F5F0E8]'
          : 'border-[#D4B47C]/40 bg-[#D4B47C]/10 text-[#F5F0E8]'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isError ? (
          <AlertCircle className="h-4 w-4 text-[#E5A09B] shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="h-4 w-4 text-[#D4B47C] shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <span>{status.message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss message"
        className="text-[#9C9486] hover:text-[#F5F0E8] shrink-0 cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ConfirmDeleteModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm Delete',
  busy = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4"
    >
      <div
        className="absolute inset-0 bg-[#050507]/85 backdrop-blur-sm"
        onClick={() => !busy && onCancel()}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-sm bg-[#121216] hairline-border p-6 sm:p-7 space-y-5 shadow-2xl">
        <div className="space-y-2">
          <h3 id="confirm-delete-title" className="font-serif text-2xl font-medium text-[#F5F0E8]">
            {title}
          </h3>
          <p className="text-[13.5px] leading-relaxed text-[#C9C2B6]">{description}</p>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className={ADMIN_SECONDARY_BTN}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#C96B65] px-5 py-2.5 text-[13px] font-semibold text-[#0A0A0C] hover:bg-[#DC827D] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function FileUploadButton({
  label,
  accept,
  kind,
  folder,
  disabled = false,
  onUploaded,
  onError,
}: {
  label: string;
  accept: string;
  kind: 'image' | 'pdf' | 'certificate';
  folder: string;
  disabled?: boolean;
  onUploaded: (result: { url: string; storagePath: string; fileName: string }) => void;
  onError: (message: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    setProgress(5);
    try {
      const result = await uploadStorageAsset(file, kind, folder, (pct) => {
        setProgress(pct);
      });
      onUploaded(result);
    } catch (err) {
      onError(formatFriendlyFirebaseError(err));
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  return (
    <div className="inline-flex flex-col gap-1.5">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled || uploading}
        onChange={(e) => void handleFileChange(e.target.files?.[0])}
        className="sr-only"
        aria-label={label}
      />
      <button
        type="button"
        disabled={disabled || uploading}
        onClick={() => inputRef.current?.click()}
        className={ADMIN_SECONDARY_BTN}
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin text-[#D4B47C]" aria-hidden="true" />
        ) : (
          <Upload className="h-4 w-4 text-[#D4B47C]" aria-hidden="true" />
        )}
        <span>{uploading ? `Uploading ${progress}%` : label}</span>
      </button>
    </div>
  );
}

export function AdminSectionCard({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#F5F0E8]/[0.08] pb-5">
        <div>
          <p className="text-[11.5px] tracking-[0.08em] text-[#D4B47C] uppercase mb-1.5">
            {eyebrow}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#F5F0E8] tracking-[-0.02em]">
            {title}
          </h2>
          <p className="mt-1.5 text-[13.5px] text-[#9C9486] max-w-[60ch]">{description}</p>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
      {children}
    </section>
  );
}
