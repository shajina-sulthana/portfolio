import { useState } from 'react';
import { ExternalLink, FileText, Loader2, Pencil, Plus, RotateCcw, Save, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatFriendlyFirebaseError } from '../../lib/firebase';
import {
  deleteCredential,
  deleteStorageAsset,
  saveCredential,
} from '../../services/portfolioService';
import type { CredentialEntryType, CredentialItem } from '../../types/portfolio';
import { sanitizeSlugId } from '../../utils/adminAuth';
import {
  ADMIN_DANGER_BTN,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminSectionCard,
  ConfirmDeleteModal,
  FileUploadButton,
  StatusBanner,
  type StatusState,
} from './AdminUiPrimitives';

export function AdminCredentialsPanel() {
  const { data, notify } = usePortfolio();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<CredentialItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CredentialItem | null>(null);
  const [status, setStatus] = useState<StatusState | null>(null);

  const isNew = Boolean(editingId && !data.credentials.some((c) => c.id === editingId));

  const startAdd = () => {
    setStatus(null);
    const id = `cred-${Date.now()}`;
    setEditingId(id);
    setDraft({
      id,
      entryType: 'certification',
      category: 'Technical Symposium Participation',
      title: '',
      description: '',
      placeholderNote: '',
      issuer: '',
      date: '',
      certificateNumber: '',
      certificateUrl: '',
      certificateFileName: '',
      certificateStoragePath: '',
      order: data.credentials.length,
    });
  };

  const handleSave = async () => {
    if (!draft) return;
    if (!draft.category.trim() || !draft.title.trim()) {
      setStatus({ type: 'error', message: 'Category and title are required.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const id = isNew ? sanitizeSlugId(draft.title, 'cred') : draft.id;
      await saveCredential({ ...draft, id }, draft.order ?? data.credentials.length);
      setEditingId(null);
      setDraft(null);
      setStatus({ type: 'success', message: `Saved "${draft.title.trim()}".` });
      notify('Certification saved.');
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveCertificateFile = async () => {
    if (!draft) return;
    if (draft.certificateStoragePath) {
      await deleteStorageAsset(draft.certificateStoragePath);
    }
    setDraft({
      ...draft,
      certificateUrl: '',
      certificateFileName: '',
      certificateStoragePath: '',
    });
    setStatus({ type: 'success', message: 'Certificate file removed from draft. Click Save Changes to persist.' });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteCredential(deleteTarget);
      setStatus({ type: 'success', message: `Deleted "${deleteTarget.title}".` });
      setDeleteTarget(null);
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSaving(false);
    }
  };

  const renderForm = () =>
    draft && (
      <div className="rounded-sm bg-[#111115] border border-[#D4B47C]/40 p-6 space-y-4">
        <h3 className="font-serif text-2xl text-[#F5F0E8]">
          {isNew ? 'Add Certification or Achievement' : `Edit: ${draft.title}`}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cred-type" className={ADMIN_LABEL_CLASS}>Section / Entry Type</label>
            <select
              id="cred-type"
              value={draft.entryType ?? 'certification'}
              onChange={(e) =>
                setDraft({ ...draft, entryType: e.target.value as CredentialEntryType })
              }
              className={ADMIN_INPUT_CLASS}
            >
              <option value="certification" className="bg-[#0A0A0C] text-[#F5F0E8]">Certification / Participation</option>
              <option value="achievement" className="bg-[#0A0A0C] text-[#F5F0E8]">Achievement / Award</option>
            </select>
          </div>
          <div>
            <label htmlFor="cred-cat" className={ADMIN_LABEL_CLASS}>Category</label>
            <input
              id="cred-cat"
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              placeholder="e.g., Technical Course Completion, Academic Achievement / Award"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cred-title" className={ADMIN_LABEL_CLASS}>Title</label>
            <input
              id="cred-title"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="cred-issuer" className={ADMIN_LABEL_CLASS}>Organization / Issuer (optional)</label>
            <input
              id="cred-issuer"
              value={draft.issuer ?? ''}
              onChange={(e) => setDraft({ ...draft, issuer: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="cred-number" className={ADMIN_LABEL_CLASS}>Certificate Number / ID (optional)</label>
            <input
              id="cred-number"
              value={draft.certificateNumber ?? ''}
              onChange={(e) => setDraft({ ...draft, certificateNumber: e.target.value })}
              placeholder="e.g., CTT-P-431458"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cred-date" className={ADMIN_LABEL_CLASS}>Date / Year (optional)</label>
            <input
              id="cred-date"
              value={draft.date ?? ''}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
              placeholder="Leave blank if not specified"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cred-desc" className={ADMIN_LABEL_CLASS}>Description</label>
            <textarea
              id="cred-desc"
              rows={3}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cred-note" className={ADMIN_LABEL_CLASS}>Short Note (shown when no certificate file is attached)</label>
            <input
              id="cred-note"
              value={draft.placeholderNote}
              onChange={(e) => setDraft({ ...draft, placeholderNote: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2 border-t border-[#F5F0E8]/[0.08] pt-4 space-y-3">
            <p className={ADMIN_LABEL_CLASS}>Certificate File (PDF or Image, max 10 MB)</p>
            <div className="flex flex-wrap items-center gap-3">
              <FileUploadButton
                label="Upload Certificate"
                accept="application/pdf,image/jpeg,image/png,image/webp"
                kind="certificate"
                folder={`portfolio/certificates/${sanitizeSlugId(draft.title || draft.id, 'cred')}`}
                onUploaded={(res) => {
                  setDraft((prev) =>
                    prev
                      ? {
                          ...prev,
                          certificateUrl: res.url,
                          certificateFileName: res.fileName,
                          certificateStoragePath: res.storagePath,
                        }
                      : prev
                  );
                  setStatus({
                    type: 'success',
                    message: `Uploaded "${res.fileName}". Click Save Changes to publish.`,
                  });
                }}
                onError={(msg) => setStatus({ type: 'error', message: msg })}
              />
              {draft.certificateUrl && (
                <>
                  <a
                    href={draft.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={ADMIN_SECONDARY_BTN}
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{draft.certificateFileName || 'Open Certificate'}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleRemoveCertificateFile()}
                    className={ADMIN_DANGER_BTN}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove File</span>
                  </button>
                </>
              )}
            </div>
            <div>
              <label htmlFor="cred-url" className={ADMIN_LABEL_CLASS}>Or Certificate URL</label>
              <input
                id="cred-url"
                value={draft.certificateUrl ?? ''}
                onChange={(e) => setDraft({ ...draft, certificateUrl: e.target.value })}
                placeholder="https://..."
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" disabled={saving} onClick={handleSave} className={ADMIN_PRIMARY_BTN}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Changes</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              const originalIdx = data.credentials.findIndex((item) => item.id === editingId);
              if (originalIdx >= 0) {
                const orig = data.credentials[originalIdx];
                setDraft({ ...orig, order: orig.order ?? originalIdx });
              } else {
                startAdd();
              }
              setStatus(null);
            }}
            className={ADMIN_SECONDARY_BTN}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setEditingId(null);
              setDraft(null);
            }}
            className={ADMIN_SECONDARY_BTN}
          >
            <X className="h-4 w-4" />
            <span>Cancel</span>
          </button>
        </div>
      </div>
    );

  return (
    <AdminSectionCard
      eyebrow="Certifications & Achievements"
      title="Certifications & Awards"
      description="Manage certificates, workshops, symposia, industrial visits, and awards. Upload PDF or image certificates to attach them to any card."
      actions={
        <button type="button" onClick={startAdd} className={ADMIN_PRIMARY_BTN}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Entry</span>
        </button>
      }
    >
      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="space-y-4">
        {isNew && renderForm()}
        {data.credentials.map((item, idx) =>
          editingId === item.id ? (
            <div key={item.id}>{renderForm()}</div>
          ) : (
            <article
              key={item.id}
              className="rounded-sm bg-[#111115] hairline-border p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <p className="text-[12px] text-[#D4B47C] font-medium">
                  {item.entryType === 'achievement' ? 'Award / Achievement · ' : 'Certification · '}
                  {item.category}
                  {item.issuer ? ` · ${item.issuer}` : ''}
                  {item.date ? ` · ${item.date}` : ''}
                </p>
                <h3 className="font-serif text-2xl text-[#F5F0E8]">{item.title}</h3>
                <p className="text-[13.5px] text-[#C9C2B6]">{item.description}</p>
                {item.certificateNumber && (
                  <p className="text-[12px] text-[#9C9486] tabular-nums">
                    Certificate No: <span className="text-[#F5F0E8] font-medium">{item.certificateNumber}</span>
                  </p>
                )}
                {item.certificateUrl && (
                  <a
                    href={item.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12.5px] text-[#D4B47C] hover:underline pt-1"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.certificateFileName || 'View uploaded certificate'}</span>
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setStatus(null);
                    setEditingId(item.id);
                    setDraft({ ...item, order: item.order ?? idx });
                  }}
                  aria-label={`Edit ${item.title}`}
                  className={ADMIN_SECONDARY_BTN}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Delete ${item.title}`}
                  className={ADMIN_DANGER_BTN}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          )
        )}
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete credential?"
        description={`This will delete "${deleteTarget?.title}" and any attached certificate file from Firebase Storage.`}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </AdminSectionCard>
  );
}
