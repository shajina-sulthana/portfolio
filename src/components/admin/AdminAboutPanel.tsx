import { useEffect, useState } from 'react';
import { Loader2, Pencil, RotateCcw, Save, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatFriendlyFirebaseError } from '../../lib/firebase';
import { saveSiteConfig } from '../../services/portfolioService';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminSectionCard,
  StatusBanner,
  type StatusState,
} from './AdminUiPrimitives';

export function AdminAboutPanel() {
  const { data, notify } = usePortfolio();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<StatusState | null>(null);

  const [aboutSummary, setAboutSummary] = useState(data.profile.aboutSummary);
  const [paragraphsText, setParagraphsText] = useState(data.profile.aboutParagraphs.join('\n\n'));
  const [interestsText, setInterestsText] = useState(data.profile.careerInterests.join('\n'));

  const resetToSaved = () => {
    setAboutSummary(data.profile.aboutSummary);
    setParagraphsText(data.profile.aboutParagraphs.join('\n\n'));
    setInterestsText(data.profile.careerInterests.join('\n'));
    setStatus(null);
  };

  useEffect(() => {
    if (!editing) {
      setAboutSummary(data.profile.aboutSummary);
      setParagraphsText(data.profile.aboutParagraphs.join('\n\n'));
      setInterestsText(data.profile.careerInterests.join('\n'));
    }
  }, [data, editing]);

  const handleCancel = () => {
    resetToSaved();
    setEditing(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setStatus(null);
    try {
      const nextParagraphs = paragraphsText
        .split(/\n{2,}/)
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 10);
      const nextInterests = interestsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);

      await saveSiteConfig({
        profile: {
          ...data.profile,
          aboutSummary: aboutSummary.trim(),
          aboutParagraphs: nextParagraphs,
          careerInterests: nextInterests,
        },
        contact: data.contact,
        resume: data.resume ?? { url: '', fileName: '', storagePath: '' },
        membership: data.membership,
        marqueeItems: data.marqueeItems,
        footerNote: data.footerNote,
      });

      setEditing(false);
      setStatus({ type: 'success', message: 'About Me section saved and live on your portfolio.' });
      notify('About Me updated.');
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminSectionCard
      eyebrow="About Me"
      title="About Me Story"
      description="Write or update your personal introduction, summary line, and career interests. Changes publish immediately to the public portfolio."
      actions={
        editing ? (
          <>
            <button type="button" disabled={saving} onClick={resetToSaved} className={ADMIN_SECONDARY_BTN}>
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
        <div>
          <label htmlFor="ab-summary" className={ADMIN_LABEL_CLASS}>
            Short Summary Line (shown beside About Me heading)
          </label>
          <input
            id="ab-summary"
            disabled={!editing}
            value={aboutSummary}
            onChange={(e) => setAboutSummary(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="ab-body" className={ADMIN_LABEL_CLASS}>
            About Me Content (separate paragraphs with a blank line)
          </label>
          <textarea
            id="ab-body"
            rows={10}
            disabled={!editing}
            value={paragraphsText}
            onChange={(e) => setParagraphsText(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
          <p className="mt-1.5 text-[11.5px] text-[#9C9486]">
            Tip: Press Enter twice between paragraphs to keep clean editorial spacing.
          </p>
        </div>

        <div>
          <label htmlFor="ab-interests" className={ADMIN_LABEL_CLASS}>
            Career Interests (one role per line)
          </label>
          <textarea
            id="ab-interests"
            rows={5}
            disabled={!editing}
            value={interestsText}
            onChange={(e) => setInterestsText(e.target.value)}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
      </div>
    </AdminSectionCard>
  );
}
