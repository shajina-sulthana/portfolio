import { useRef, useState } from 'react';
import { Code2, Download, Loader2, Upload } from 'lucide-react';
import { DEFAULT_PORTFOLIO_DATA } from '../../data/portfolio';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatFriendlyFirebaseError } from '../../lib/firebase';
import { replaceAllPortfolioData } from '../../services/portfolioService';
import type { PortfolioData } from '../../types/portfolio';
import {
  generatePortfolioTsSource,
  parsePortfolioJson,
  triggerTextFileDownload,
} from '../../utils/portfolioStorage';
import {
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminSectionCard,
  ConfirmDeleteModal,
  StatusBanner,
  type StatusState,
} from './AdminUiPrimitives';

export function AdminBackupPanel() {
  const { data } = usePortfolio();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<StatusState | null>(null);
  const [pendingImport, setPendingImport] = useState<PortfolioData | null>(null);
  const [busy, setBusy] = useState(false);

  const handleExportJson = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    triggerTextFileDownload(
      JSON.stringify(data, null, 2),
      `portfolio-backup-${stamp}.json`,
      'application/json'
    );
    setStatus({
      type: 'success',
      message: `Exported portfolio-backup-${stamp}.json.`,
    });
  };

  const handleExportTs = () => {
    triggerTextFileDownload(
      generatePortfolioTsSource(data),
      'portfolio.ts',
      'text/typescript'
    );
    setStatus({
      type: 'success',
      message: 'Exported src/data/portfolio.ts snapshot for source-code backup.',
    });
  };

  const handleSelectFile = async (file: File | undefined) => {
    if (!file) return;
    setStatus(null);
    const text = await file.text();
    const { data: parsed, error } = parsePortfolioJson(text, DEFAULT_PORTFOLIO_DATA);
    if (error || !parsed) {
      setStatus({ type: 'error', message: error || 'Invalid backup file.' });
      return;
    }
    setPendingImport(parsed);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleConfirmRestore = async () => {
    if (!pendingImport) return;
    setBusy(true);
    setStatus(null);
    try {
      await replaceAllPortfolioData(pendingImport);
      setPendingImport(null);
      setStatus({
        type: 'success',
        message: 'Backup restored into Cloud Firestore. Public portfolio is now updated.',
      });
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminSectionCard
      eyebrow="Download & Backup"
      title="Backup, Export & Restore"
      description="Export your Firestore database separately from your source code, or restore a previous JSON snapshot."
    >
      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-sm bg-[#111115] hairline-border p-6 space-y-4">
          <h3 className="font-serif text-2xl text-[#F5F0E8]">Export Data</h3>
          <p className="text-[13.5px] leading-relaxed text-[#C9C2B6]">
            Download a portable JSON backup of all database collections, or export a static{' '}
            <code className="text-[#D4B47C]">portfolio.ts</code> file to bundle inside a source-code ZIP.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button type="button" onClick={handleExportJson} className={ADMIN_PRIMARY_BTN}>
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export JSON Backup</span>
            </button>
            <button type="button" onClick={handleExportTs} className={ADMIN_SECONDARY_BTN}>
              <Code2 className="h-4 w-4" aria-hidden="true" />
              <span>Export portfolio.ts</span>
            </button>
          </div>
        </div>

        <div className="rounded-sm bg-[#111115] hairline-border p-6 space-y-4">
          <h3 className="font-serif text-2xl text-[#F5F0E8]">Restore From Backup</h3>
          <p className="text-[13.5px] leading-relaxed text-[#C9C2B6]">
            Upload a previously exported JSON backup file. You will see a summary preview and confirmation prompt before Firestore is updated.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleSelectFile(e.target.files?.[0])}
            className="sr-only"
            aria-label="Import JSON backup file"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className={ADMIN_SECONDARY_BTN}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#D4B47C]" aria-hidden="true" />
            ) : (
              <Upload className="h-4 w-4 text-[#D4B47C]" aria-hidden="true" />
            )}
            <span>Import JSON Backup</span>
          </button>
        </div>
      </div>

      <div className="rounded-sm bg-[#111115] hairline-border p-6 sm:p-8 space-y-4">
        <h3 className="font-serif text-2xl text-[#F5F0E8]">
          How to Restore on Another Computer
        </h3>
        <ol className="list-decimal list-inside space-y-2 text-[13.5px] leading-relaxed text-[#C9C2B6]">
          <li>Unzip or clone your portfolio source code on the new computer (database and uploaded assets live separately in Firebase).</li>
          <li>Run <code className="text-[#D4B47C]">npm install</code> to install dependencies.</li>
          <li>Verify <code className="text-[#D4B47C]">firebase-applet-config.json</code> points to your Firebase project (deploy <code className="text-[#D4B47C]">firestore.rules</code> and <code className="text-[#D4B47C]">storage.rules</code> if migrating projects).</li>
          <li>Start the site, sign in at <code className="text-[#D4B47C]">/admin</code> with your authorized admin account, and use <strong>Import JSON Backup</strong> above.</li>
          <li>If moving to a brand-new Firebase project, re-upload your portrait, project images, certificates, and PDF resume so URLs point to the new Storage bucket.</li>
        </ol>
      </div>

      <ConfirmDeleteModal
        open={Boolean(pendingImport)}
        title="Restore this JSON backup?"
        description={
          pendingImport
            ? `This will overwrite your Cloud Firestore content with "${pendingImport.profile.name}" (${pendingImport.projects.length} projects, ${pendingImport.skillGroups.length} skill categories, ${pendingImport.experience.length} experience, ${pendingImport.education.length} education, ${pendingImport.credentials.length} credentials).`
            : ''
        }
        confirmLabel="Restore to Firestore"
        busy={busy}
        onCancel={() => setPendingImport(null)}
        onConfirm={handleConfirmRestore}
      />
    </AdminSectionCard>
  );
}
