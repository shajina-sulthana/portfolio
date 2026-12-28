import { useEffect, useState } from 'react';
import { Loader2, Pencil, RotateCcw, Save, ShieldCheck, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatFriendlyFirebaseError } from '../../lib/firebase';
import { saveSiteConfig } from '../../services/portfolioService';
import type { MembershipData } from '../../types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminSectionCard,
  StatusBanner,
  type StatusState,
} from './AdminUiPrimitives';

export function AdminMembershipPanel() {
  const { data, notify } = usePortfolio();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<StatusState | null>(null);
  const [draft, setDraft] = useState<MembershipData>(data.membership);

  useEffect(() => {
    if (!editing) {
      setDraft(data.membership);
    }
  }, [data.membership, editing]);

  const resetForm = () => {
    setDraft(data.membership);
    setStatus(null);
  };

  const handleCancel = () => {
    resetForm();
    setEditing(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);
    try {
      await saveSiteConfig({
        profile: data.profile,
        contact: data.contact,
        resume: data.resume ?? { url: '', fileName: '', storagePath: '' },
        membership: draft,
        marqueeItems: data.marqueeItems,
        footerNote: data.footerNote,
      });
      setEditing(false);
      setStatus({ type: 'success', message: 'IEEE Student Membership details saved to Firestore.' });
      notify('IEEE membership saved.');
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminSectionCard
      eyebrow="Professional Membership"
      title="IEEE Student Membership"
      description="Manage the official membership card details shown on your public portfolio."
      actions={
        editing ? (
          <>
            <button type="button" disabled={saving} onClick={resetForm} className={ADMIN_SECONDARY_BTN}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
            <button type="button" disabled={saving} onClick={handleCancel} className={ADMIN_SECONDARY_BTN}>
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Cancel</span>
            </button>
            <button type="button" disabled={saving} onClick={handleSave} className={ADMIN_PRIMARY_BTN}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Save Changes</span>
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setEditing(true)} className={ADMIN_PRIMARY_BTN}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>Edit</span>
          </button>
        )
      }
    >
      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="rounded-sm bg-[#111115] hairline-border p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-[#F5F0E8]/[0.08] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#D4B47C]/40 bg-[#D4B47C]/10 text-[#D4B47C]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#D4B47C] font-medium">
              Official Card Fields
            </p>
            <p className="text-[13px] text-[#9C9486]">
              Updates reflect immediately on the public IEEE Student Membership section.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="mb-org" className={ADMIN_LABEL_CLASS}>Membership Organization</label>
            <input
              id="mb-org"
              disabled={!editing}
              value={draft.organization}
              onChange={(e) => setDraft({ ...draft, organization: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="mb-category" className={ADMIN_LABEL_CLASS}>Membership Category</label>
            <input
              id="mb-category"
              disabled={!editing}
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="mb-name" className={ADMIN_LABEL_CLASS}>Member Name</label>
            <input
              id="mb-name"
              disabled={!editing}
              value={draft.memberName}
              onChange={(e) => setDraft({ ...draft, memberName: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="mb-id" className={ADMIN_LABEL_CLASS}>IEEE Membership ID</label>
            <input
              id="mb-id"
              disabled={!editing}
              value={draft.memberId}
              onChange={(e) => setDraft({ ...draft, memberId: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="mb-section" className={ADMIN_LABEL_CLASS}>IEEE Section</label>
            <input
              id="mb-section"
              disabled={!editing}
              value={draft.section}
              onChange={(e) => setDraft({ ...draft, section: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="mb-validity" className={ADMIN_LABEL_CLASS}>Membership Validity</label>
            <input
              id="mb-validity"
              disabled={!editing}
              value={draft.validity}
              onChange={(e) => setDraft({ ...draft, validity: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="mb-institution" className={ADMIN_LABEL_CLASS}>Institution</label>
            <input
              id="mb-institution"
              disabled={!editing}
              value={draft.institution}
              onChange={(e) => setDraft({ ...draft, institution: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    </AdminSectionCard>
  );
}
