import { useState } from 'react';
import { Download, ExternalLink, FileText, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatFriendlyFirebaseError } from '../../lib/firebase';
import { deleteStorageAsset, saveSiteConfig } from '../../services/portfolioService';
import { triggerResumeDownload } from '../../utils/resumePdf';
import {
  ADMIN_DANGER_BTN,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminSectionCard,
  ConfirmDeleteModal,
  FileUploadButton,
  StatusBanner,
  type StatusState,
} from './AdminUiPrimitives';

export function AdminResumePanel() {
  const { data, notify } = usePortfolio();
  const [status, setStatus] = useState<StatusState | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const currentResume = data.resume ?? { url: '', fileName: '', storagePath: '' };

  const handleUploaded = async (result: { url: string; storagePath: string; fileName: string }) => {
    setBusy(true);
    setStatus(null);
    const oldPath = currentResume.storagePath;
    try {
      await saveSiteConfig({
        profile: data.profile,
        contact: data.contact,
        resume: {
          url: result.url,
          fileName: result.fileName,
          storagePath: result.storagePath,
        },
        membership: data.membership,
        marqueeItems: data.marqueeItems,
        footerNote: data.footerNote,
      });

      if (oldPath && oldPath !== result.storagePath) {
        await deleteStorageAsset(oldPath);
      }

      setStatus({
        type: 'success',
        message: `Uploaded and published "${result.fileName}". Visitors now download this PDF.`,
      });
      notify('Resume PDF updated.');
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleClearCustomResume = async () => {
    setBusy(true);
    setStatus(null);
    try {
      const oldPath = currentResume.storagePath;
      await saveSiteConfig({
        profile: data.profile,
        contact: data.contact,
        resume: { url: '', fileName: '', storagePath: '' },
        membership: data.membership,
        marqueeItems: data.marqueeItems,
        footerNote: data.footerNote,
      });
      if (oldPath) {
        await deleteStorageAsset(oldPath);
      }
      setConfirmClear(false);
      setStatus({
        type: 'success',
        message: 'Removed custom uploaded PDF. Visitors will now receive the auto-generated portfolio PDF.',
      });
      notify('Uploaded resume removed.');
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadCurrent = () => {
    if (currentResume.url) {
      const link = document.createElement('a');
      link.href = currentResume.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
      return;
    }
    triggerResumeDownload(data);
    setStatus({ type: 'success', message: 'Downloaded auto-generated resume PDF.' });
  };

  return (
    <AdminSectionCard
      eyebrow="Resume Management"
      title="PDF Resume"
      description="Upload a custom PDF resume to Firebase Storage, replace the previous version, or download the active file."
    >
      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="rounded-sm bg-[#111115] hairline-border p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F5F0E8]/[0.08] pb-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-[#D4B47C]/10 border border-[#D4B47C]/40 text-[#D4B47C]">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[12px] tracking-[0.04em] text-[#D4B47C] font-medium mb-1">
                {currentResume.url ? 'Uploaded PDF Active' : 'Auto-Generated PDF Active'}
              </p>
              <h3 className="font-serif text-2xl text-[#F5F0E8]">
                {currentResume.url
                  ? currentResume.fileName || 'Resume.pdf'
                  : 'Dynamic Portfolio Resume'}
              </h3>
              <p className="text-[13px] text-[#9C9486] mt-1 max-w-[54ch]">
                {currentResume.url
                  ? 'Stored separately in Firebase Storage and linked directly to the public "Download Resume" button.'
                  : 'No custom PDF uploaded yet. Visitors currently download a clean PDF generated automatically from your live Firestore profile.'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <FileUploadButton
            label={currentResume.url ? 'Replace PDF Resume' : 'Upload PDF Resume'}
            accept="application/pdf"
            kind="pdf"
            folder="portfolio/resume"
            disabled={busy}
            onUploaded={(res) => void handleUploaded(res)}
            onError={(msg) => setStatus({ type: 'error', message: msg })}
          />

          <button type="button" onClick={handleDownloadCurrent} className={ADMIN_PRIMARY_BTN}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download Current Resume</span>
          </button>

          {currentResume.url && (
            <>
              <a
                href={currentResume.url}
                target="_blank"
                rel="noopener noreferrer"
                className={ADMIN_SECONDARY_BTN}
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>Open PDF</span>
              </a>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmClear(true)}
                className={ADMIN_DANGER_BTN}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Remove Uploaded PDF</span>
              </button>
            </>
          )}
        </div>
      </div>

      <ConfirmDeleteModal
        open={confirmClear}
        title="Remove uploaded resume PDF?"
        description="This deletes the custom PDF file from Firebase Storage. Your public site will fall back to generating a PDF from your live profile data."
        confirmLabel="Remove PDF"
        busy={busy}
        onCancel={() => setConfirmClear(false)}
        onConfirm={handleClearCustomResume}
      />
    </AdminSectionCard>
  );
}
