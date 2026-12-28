import { useState } from 'react';
import { Loader2, Pencil, Plus, RotateCcw, Save, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatFriendlyFirebaseError } from '../../lib/firebase';
import {
  deleteEducation,
  deleteExperience,
  saveEducation,
  saveExperience,
} from '../../services/portfolioService';
import type { EducationItem, ExperienceItem } from '../../types/portfolio';
import { sanitizeSlugId } from '../../utils/adminAuth';
import {
  ADMIN_DANGER_BTN,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminSectionCard,
  ConfirmDeleteModal,
  StatusBanner,
  type StatusState,
} from './AdminUiPrimitives';

export function AdminExperiencePanel() {
  const { data, notify } = usePortfolio();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ExperienceItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceItem | null>(null);
  const [status, setStatus] = useState<StatusState | null>(null);

  const isNew = Boolean(editingId && !data.experience.some((e) => e.id === editingId));

  const startAdd = () => {
    setStatus(null);
    const id = `exp-${Date.now()}`;
    setEditingId(id);
    setDraft({
      id,
      organization: '',
      role: '',
      type: 'Internship',
      period: '',
      summary: '',
      note: '',
      order: data.experience.length,
    });
  };

  const handleSave = async () => {
    if (!draft) return;
    if (!draft.organization.trim() || !draft.role.trim()) {
      setStatus({ type: 'error', message: 'Organization and role are required.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const id = isNew ? sanitizeSlugId(`${draft.organization}-${draft.role}`, 'exp') : draft.id;
      await saveExperience({ ...draft, id }, draft.order ?? data.experience.length);
      setEditingId(null);
      setDraft(null);
      setStatus({ type: 'success', message: `Saved "${draft.organization.trim()}".` });
      notify('Experience saved.');
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteExperience(deleteTarget.id);
      setStatus({ type: 'success', message: `Deleted "${deleteTarget.organization}".` });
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
          {isNew ? 'Add Experience / Internship' : `Edit: ${draft.organization}`}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="exp-org" className={ADMIN_LABEL_CLASS}>Organization</label>
            <input
              id="exp-org"
              value={draft.organization}
              onChange={(e) => setDraft({ ...draft, organization: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="exp-role" className={ADMIN_LABEL_CLASS}>Role / Title</label>
            <input
              id="exp-role"
              value={draft.role}
              onChange={(e) => setDraft({ ...draft, role: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="exp-type" className={ADMIN_LABEL_CLASS}>Type</label>
            <input
              id="exp-type"
              value={draft.type}
              onChange={(e) => setDraft({ ...draft, type: e.target.value })}
              placeholder="Internship, Full-Time, Freelance"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="exp-period" className={ADMIN_LABEL_CLASS}>Period (optional)</label>
            <input
              id="exp-period"
              value={draft.period ?? ''}
              onChange={(e) => setDraft({ ...draft, period: e.target.value })}
              placeholder="e.g., May 2025 – Jul 2025"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="exp-summary" className={ADMIN_LABEL_CLASS}>Summary</label>
            <textarea
              id="exp-summary"
              rows={3}
              value={draft.summary}
              onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="exp-note" className={ADMIN_LABEL_CLASS}>Additional Note (optional)</label>
            <input
              id="exp-note"
              value={draft.note}
              onChange={(e) => setDraft({ ...draft, note: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" disabled={saving} onClick={handleSave} className={ADMIN_PRIMARY_BTN}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Changes</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              const originalIdx = data.experience.findIndex((item) => item.id === editingId);
              if (originalIdx >= 0) {
                const orig = data.experience[originalIdx];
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
      eyebrow="Experience Management"
      title="Internships & Experience"
      description="Add, edit, or delete internships and work experience records."
      actions={
        <button type="button" onClick={startAdd} className={ADMIN_PRIMARY_BTN}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Experience</span>
        </button>
      }
    >
      <StatusBanner status={status} onDismiss={() => setStatus(null)} />
      <div className="space-y-4">
        {isNew && renderForm()}
        {data.experience.map((item, idx) =>
          editingId === item.id ? (
            <div key={item.id}>{renderForm()}</div>
          ) : (
            <article
              key={item.id}
              className="rounded-sm bg-[#111115] hairline-border p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="text-[12px] text-[#D4B47C] font-medium">
                  {item.type}
                  {item.period ? ` · ${item.period}` : ''}
                </p>
                <h3 className="font-serif text-2xl text-[#F5F0E8]">{item.organization}</h3>
                <p className="text-[14px] text-[#C9C2B6]">{item.role}</p>
                <p className="text-[13.5px] text-[#9C9486] pt-1">{item.summary}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setStatus(null);
                    setEditingId(item.id);
                    setDraft({ ...item, order: item.order ?? idx });
                  }}
                  aria-label={`Edit ${item.organization}`}
                  className={ADMIN_SECONDARY_BTN}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Delete ${item.organization}`}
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
        title="Delete experience entry?"
        description={`Remove "${deleteTarget?.organization} — ${deleteTarget?.role}" permanently from Firestore?`}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </AdminSectionCard>
  );
}

export function AdminEducationPanel() {
  const { data, notify } = usePortfolio();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EducationItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<EducationItem | null>(null);
  const [status, setStatus] = useState<StatusState | null>(null);

  const isNew = Boolean(editingId && !data.education.some((e) => e.id === editingId));

  const startAdd = () => {
    setStatus(null);
    const id = `edu-${Date.now()}`;
    setEditingId(id);
    setDraft({
      id,
      degree: '',
      institution: '',
      location: '',
      stage: '',
      cgpa: '',
      graduationYear: '',
      details: '',
      order: data.education.length,
    });
  };

  const handleSave = async () => {
    if (!draft) return;
    if (!draft.degree.trim() || !draft.institution.trim()) {
      setStatus({ type: 'error', message: 'Degree and institution are required.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const id = isNew ? sanitizeSlugId(draft.degree, 'edu') : draft.id;
      await saveEducation({ ...draft, id }, draft.order ?? data.education.length);
      setEditingId(null);
      setDraft(null);
      setStatus({ type: 'success', message: `Saved education entry "${draft.degree.trim()}".` });
      notify('Education saved.');
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteEducation(deleteTarget.id);
      setStatus({ type: 'success', message: `Deleted "${deleteTarget.degree}".` });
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
          {isNew ? 'Add Education Record' : `Edit: ${draft.degree}`}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="edu-degree" className={ADMIN_LABEL_CLASS}>Degree</label>
            <input
              id="edu-degree"
              value={draft.degree}
              onChange={(e) => setDraft({ ...draft, degree: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="edu-inst" className={ADMIN_LABEL_CLASS}>College / Institution</label>
            <input
              id="edu-inst"
              value={draft.institution}
              onChange={(e) => setDraft({ ...draft, institution: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="edu-loc" className={ADMIN_LABEL_CLASS}>Location</label>
            <input
              id="edu-loc"
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="edu-stage" className={ADMIN_LABEL_CLASS}>Stage / Year</label>
            <input
              id="edu-stage"
              value={draft.stage}
              onChange={(e) => setDraft({ ...draft, stage: e.target.value })}
              placeholder="e.g., Final Year (2022–2026)"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="edu-cgpa" className={ADMIN_LABEL_CLASS}>CGPA / Score</label>
            <input
              id="edu-cgpa"
              value={draft.cgpa}
              onChange={(e) => setDraft({ ...draft, cgpa: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="edu-grad-year" className={ADMIN_LABEL_CLASS}>Graduation Year</label>
            <input
              id="edu-grad-year"
              value={draft.graduationYear ?? ''}
              onChange={(e) => setDraft({ ...draft, graduationYear: e.target.value })}
              placeholder="e.g., 2026"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="edu-details" className={ADMIN_LABEL_CLASS}>Academic Details (optional)</label>
            <textarea
              id="edu-details"
              rows={3}
              value={draft.details ?? ''}
              onChange={(e) => setDraft({ ...draft, details: e.target.value })}
              placeholder="Relevant coursework, honors, or thesis focus..."
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" disabled={saving} onClick={handleSave} className={ADMIN_PRIMARY_BTN}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Changes</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              const originalIdx = data.education.findIndex((item) => item.id === editingId);
              if (originalIdx >= 0) {
                const orig = data.education[originalIdx];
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
      eyebrow="Education Management"
      title="Academic Qualifications"
      description="Manage your degree, college, CGPA, and optional academic highlights."
      actions={
        <button type="button" onClick={startAdd} className={ADMIN_PRIMARY_BTN}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Education</span>
        </button>
      }
    >
      <StatusBanner status={status} onDismiss={() => setStatus(null)} />
      <div className="space-y-4">
        {isNew && renderForm()}
        {data.education.map((edu, idx) =>
          editingId === edu.id ? (
            <div key={edu.id}>{renderForm()}</div>
          ) : (
            <article
              key={edu.id}
              className="rounded-sm bg-[#111115] hairline-border p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="text-[12px] text-[#D4B47C] font-medium">
                  {edu.stage}
                  {edu.graduationYear ? ` · Class of ${edu.graduationYear}` : ''}
                  {edu.location ? ` · ${edu.location}` : ''}
                </p>
                <h3 className="font-serif text-2xl text-[#F5F0E8]">{edu.degree}</h3>
                <p className="text-[14px] text-[#C9C2B6]">{edu.institution}</p>
                <p className="text-[13.5px] text-[#D4B47C] font-medium tabular-nums">CGPA: {edu.cgpa}</p>
                {edu.details && <p className="text-[13px] text-[#9C9486] pt-1">{edu.details}</p>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setStatus(null);
                    setEditingId(edu.id);
                    setDraft({ ...edu, order: edu.order ?? idx });
                  }}
                  aria-label={`Edit ${edu.degree}`}
                  className={ADMIN_SECONDARY_BTN}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(edu)}
                  aria-label={`Delete ${edu.degree}`}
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
        title="Delete education entry?"
        description={`Remove "${deleteTarget?.degree}" at ${deleteTarget?.institution} permanently from Firestore?`}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </AdminSectionCard>
  );
}
