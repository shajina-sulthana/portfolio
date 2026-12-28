import { useState } from 'react';
import { Check, Loader2, Pencil, Plus, RotateCcw, Save, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatFriendlyFirebaseError } from '../../lib/firebase';
import { deleteSkillGroup, saveSkillGroup } from '../../services/portfolioService';
import type { SkillGroup } from '../../types/portfolio';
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

export function AdminSkillsPanel() {
  const { data, notify } = usePortfolio();
  const [quickSkillName, setQuickSkillName] = useState('');
  const [quickCategoryId, setQuickCategoryId] = useState<string>(data.skillGroups[0]?.id ?? '');
  const [editingSkill, setEditingSkill] = useState<{
    groupId: string;
    itemIndex: number;
    value: string;
  } | null>(null);
  const [deleteSkillTarget, setDeleteSkillTarget] = useState<{
    group: SkillGroup;
    itemIndex: number;
    skillName: string;
  } | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ id: string; title: string; itemsText: string; order: number } | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SkillGroup | null>(null);
  const [status, setStatus] = useState<StatusState | null>(null);

  const effectiveQuickCategoryId = data.skillGroups.some((g) => g.id === quickCategoryId)
    ? quickCategoryId
    : data.skillGroups[0]?.id ?? '';

  const handleQuickAddSkill = async () => {
    const trimmed = quickSkillName.trim();
    if (!trimmed) {
      setStatus({ type: 'error', message: 'Enter a skill name before adding.' });
      return;
    }
    const groupIdx = data.skillGroups.findIndex((g) => g.id === effectiveQuickCategoryId);
    if (groupIdx < 0) {
      setStatus({ type: 'error', message: 'Create a skill category first.' });
      return;
    }
    const group = data.skillGroups[groupIdx];
    if (group.items.some((i) => i.toLowerCase() === trimmed.toLowerCase())) {
      setStatus({ type: 'error', message: `"${trimmed}" already exists in ${group.title}.` });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      await saveSkillGroup(
        {
          ...group,
          items: [...group.items, trimmed].slice(0, 30),
        },
        group.order ?? groupIdx
      );
      setQuickSkillName('');
      setStatus({ type: 'success', message: `Added "${trimmed}" to ${group.title}.` });
      notify(`Added skill "${trimmed}".`);
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveInlineSkill = async () => {
    if (!editingSkill) return;
    const trimmed = editingSkill.value.trim();
    if (!trimmed) {
      setStatus({ type: 'error', message: 'Skill name cannot be empty.' });
      return;
    }
    const groupIdx = data.skillGroups.findIndex((g) => g.id === editingSkill.groupId);
    if (groupIdx < 0) return;
    const group = data.skillGroups[groupIdx];
    const nextItems = [...group.items];
    nextItems[editingSkill.itemIndex] = trimmed;

    setSaving(true);
    setStatus(null);
    try {
      await saveSkillGroup({ ...group, items: nextItems }, group.order ?? groupIdx);
      setEditingSkill(null);
      setStatus({ type: 'success', message: `Updated skill to "${trimmed}".` });
      notify('Skill updated.');
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDeleteSingleSkill = async () => {
    if (!deleteSkillTarget) return;
    const { group, itemIndex, skillName } = deleteSkillTarget;
    const groupIdx = data.skillGroups.findIndex((g) => g.id === group.id);
    setSaving(true);
    setStatus(null);
    try {
      const nextItems = group.items.filter((_, idx) => idx !== itemIndex);
      await saveSkillGroup({ ...group, items: nextItems }, group.order ?? Math.max(0, groupIdx));
      setDeleteSkillTarget(null);
      setStatus({ type: 'success', message: `Deleted "${skillName}" from ${group.title}.` });
      notify(`Deleted "${skillName}".`);
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (group: SkillGroup, idx: number) => {
    setStatus(null);
    setEditingId(group.id);
    setDraft({
      id: group.id,
      title: group.title,
      itemsText: group.items.join('\n'),
      order: group.order ?? idx,
    });
  };

  const startAdd = () => {
    setStatus(null);
    const id = `skill-cat-${Date.now()}`;
    setEditingId(id);
    setDraft({
      id,
      title: '',
      itemsText: '',
      order: data.skillGroups.length,
    });
  };

  const handleResetDraft = () => {
    if (!editingId) return;
    const originalIdx = data.skillGroups.findIndex((g) => g.id === editingId);
    if (originalIdx >= 0) {
      const original = data.skillGroups[originalIdx];
      setDraft({
        id: original.id,
        title: original.title,
        itemsText: original.items.join('\n'),
        order: original.order ?? originalIdx,
      });
    } else {
      setDraft({ id: editingId, title: '', itemsText: '', order: data.skillGroups.length });
    }
    setStatus(null);
  };

  const handleSave = async () => {
    if (!draft) return;
    if (!draft.title.trim()) {
      setStatus({ type: 'error', message: 'Please enter a skill category title.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const id = data.skillGroups.some((g) => g.id === draft.id)
        ? draft.id
        : sanitizeSlugId(draft.title, 'skills');
      const items = draft.itemsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 30);

      await saveSkillGroup(
        {
          id,
          index: String(draft.order + 1).padStart(2, '0'),
          title: draft.title.trim(),
          items,
          order: draft.order,
        },
        draft.order
      );
      setEditingId(null);
      setDraft(null);
      setStatus({ type: 'success', message: `Saved skill category "${draft.title.trim()}".` });
      notify('Skills saved.');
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
      await deleteSkillGroup(deleteTarget.id);
      setStatus({ type: 'success', message: `Deleted category "${deleteTarget.title}".` });
      setDeleteTarget(null);
      notify('Skill category deleted.');
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminSectionCard
      eyebrow="Technical Skills"
      title="Technical Skills Manager"
      description="Add individual skills by picking a category, edit or delete any skill inline, or manage full skill categories."
      actions={
        <button type="button" onClick={startAdd} className={ADMIN_PRIMARY_BTN}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Category</span>
        </button>
      }
    >
      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      {/* Quick Add Skill Form */}
      <div className="rounded-sm bg-[#111115] hairline-border p-5 sm:p-6 space-y-4">
        <h3 className="font-serif text-2xl text-[#F5F0E8]">Quick Add Skill</h3>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
          <div className="sm:col-span-5">
            <label htmlFor="quick-skill-input" className={ADMIN_LABEL_CLASS}>
              Skill Name
            </label>
            <input
              id="quick-skill-input"
              value={quickSkillName}
              onChange={(e) => setQuickSkillName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleQuickAddSkill();
                }
              }}
              placeholder="e.g., React, TensorFlow, FastAPI"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="quick-skill-category" className={ADMIN_LABEL_CLASS}>
              Skill Category
            </label>
            <select
              id="quick-skill-category"
              value={effectiveQuickCategoryId}
              onChange={(e) => setQuickCategoryId(e.target.value)}
              className={ADMIN_INPUT_CLASS}
            >
              {data.skillGroups.map((g) => (
                <option key={g.id} value={g.id} className="bg-[#0A0A0C] text-[#F5F0E8]">
                  {g.title}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <button
              type="button"
              disabled={saving || data.skillGroups.length === 0}
              onClick={() => void handleQuickAddSkill()}
              className={`${ADMIN_PRIMARY_BTN} w-full`}
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span>Add Skill</span>
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {editingId && draft && !data.skillGroups.some((g) => g.id === editingId) && (
          <div className="rounded-sm bg-[#111115] border border-[#D4B47C]/40 p-6 space-y-4">
            <h3 className="font-serif text-2xl text-[#F5F0E8]">New Skill Category</h3>
            <div>
              <label htmlFor="sk-new-title" className={ADMIN_LABEL_CLASS}>Category Title</label>
              <input
                id="sk-new-title"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="e.g., Frameworks & Libraries"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="sk-new-items" className={ADMIN_LABEL_CLASS}>Initial Skills (one per line)</label>
              <textarea
                id="sk-new-items"
                rows={4}
                value={draft.itemsText}
                onChange={(e) => setDraft({ ...draft, itemsText: e.target.value })}
                placeholder={'React\nTypeScript\nTailwind CSS'}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" disabled={saving} onClick={handleSave} className={ADMIN_PRIMARY_BTN}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                <span>Save Changes</span>
              </button>
              <button type="button" disabled={saving} onClick={handleResetDraft} className={ADMIN_SECONDARY_BTN}>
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
        )}

        {data.skillGroups.map((group, idx) => {
          const isEditing = editingId === group.id && draft;
          return (
            <div key={group.id} className="rounded-sm bg-[#111115] hairline-border p-6 space-y-5">
              {isEditing ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="sm:col-span-3">
                      <label htmlFor={`sk-title-${group.id}`} className={ADMIN_LABEL_CLASS}>Category Title</label>
                      <input
                        id={`sk-title-${group.id}`}
                        value={draft.title}
                        onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                        className={ADMIN_INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor={`sk-order-${group.id}`} className={ADMIN_LABEL_CLASS}>Order</label>
                      <input
                        id={`sk-order-${group.id}`}
                        type="number"
                        min={0}
                        max={100}
                        value={draft.order}
                        onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) || 0 })}
                        className={ADMIN_INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor={`sk-items-${group.id}`} className={ADMIN_LABEL_CLASS}>Skills (one per line)</label>
                    <textarea
                      id={`sk-items-${group.id}`}
                      rows={5}
                      value={draft.itemsText}
                      onChange={(e) => setDraft({ ...draft, itemsText: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button type="button" disabled={saving} onClick={handleSave} className={ADMIN_PRIMARY_BTN}>
                      {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                      <span>Save Changes</span>
                    </button>
                    <button type="button" disabled={saving} onClick={handleResetDraft} className={ADMIN_SECONDARY_BTN}>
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
                </>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F5F0E8]/[0.08] pb-4">
                    <div className="flex items-baseline gap-3">
                      <span className="text-xs tabular-nums text-[#D4B47C] font-medium">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="font-serif text-2xl text-[#F5F0E8]">{group.title}</h3>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(group, idx)}
                        aria-label={`Edit category ${group.title}`}
                        className={ADMIN_SECONDARY_BTN}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit Category</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(group)}
                        aria-label={`Delete category ${group.title}`}
                        className={ADMIN_DANGER_BTN}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {group.items.length === 0 ? (
                    <p className="text-[13.5px] text-[#9C9486]">
                      No skills in this category yet. Use Quick Add Skill above to add one.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#F5F0E8]/[0.06]">
                      {group.items.map((skill, itemIdx) => {
                        const isSkillEditing =
                          editingSkill?.groupId === group.id && editingSkill?.itemIndex === itemIdx;
                        return (
                          <li
                            key={`${group.id}-${itemIdx}`}
                            className="py-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                          >
                            {isSkillEditing ? (
                              <div className="flex flex-1 flex-wrap sm:flex-nowrap items-center gap-2">
                                <input
                                  aria-label={`Edit skill ${skill}`}
                                  value={editingSkill.value}
                                  onChange={(e) =>
                                    setEditingSkill({ ...editingSkill, value: e.target.value })
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      void handleSaveInlineSkill();
                                    } else if (e.key === 'Escape') {
                                      setEditingSkill(null);
                                    }
                                  }}
                                  className={`${ADMIN_INPUT_CLASS} py-1.5`}
                                />
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => void handleSaveInlineSkill()}
                                  aria-label="Save skill edit"
                                  className="inline-flex h-9 items-center gap-1 rounded-sm bg-[#D4B47C] px-3 text-[12.5px] font-semibold text-[#0A0A0C] hover:bg-[#E5CCA0] cursor-pointer"
                                >
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Save</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => setEditingSkill(null)}
                                  aria-label="Cancel skill edit"
                                  className="inline-flex h-9 items-center gap-1 rounded-sm border border-[#F5F0E8]/18 bg-[#F5F0E8]/[0.02] px-3 text-[12.5px] text-[#C9C2B6] hover:text-[#F5F0E8] cursor-pointer"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Cancel</span>
                                </button>
                              </div>
                            ) : (
                              <>
                                <span className="text-[14px] text-[#F5F0E8]">{skill}</span>
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditingSkill({
                                        groupId: group.id,
                                        itemIndex: itemIdx,
                                        value: skill,
                                      })
                                    }
                                    aria-label={`Edit skill ${skill}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#F5F0E8]/15 text-[#C9C2B6] hover:border-[#D4B47C] hover:text-[#D4B47C] transition-colors cursor-pointer"
                                  >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setDeleteSkillTarget({
                                        group,
                                        itemIndex: itemIdx,
                                        skillName: skill,
                                      })
                                    }
                                    aria-label={`Delete skill ${skill}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#E5A09B]/35 text-[#E5A09B] hover:border-[#E5A09B]/70 hover:bg-[#E5A09B]/15 transition-colors cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete skill category?"
        description={`This will permanently remove "${deleteTarget?.title}" and its ${deleteTarget?.items.length ?? 0} skills from Cloud Firestore.`}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <ConfirmDeleteModal
        open={Boolean(deleteSkillTarget)}
        title="Delete skill?"
        description={`Remove "${deleteSkillTarget?.skillName}" from "${deleteSkillTarget?.group.title}"?`}
        confirmLabel="Delete Skill"
        busy={saving}
        onCancel={() => setDeleteSkillTarget(null)}
        onConfirm={handleConfirmDeleteSingleSkill}
      />
    </AdminSectionCard>
  );
}
