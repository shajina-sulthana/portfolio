import { useState } from 'react';
import { ExternalLink, Github, Loader2, Pencil, Plus, RotateCcw, Save, Star, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatFriendlyFirebaseError } from '../../lib/firebase';
import { deleteProject, saveProject } from '../../services/portfolioService';
import type { EditableProjectCategory, ProjectItem } from '../../types/portfolio';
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

const CATEGORY_OPTIONS: Array<{ id: EditableProjectCategory; label: string }> = [
  { id: 'ai-ml', label: 'AI & ML' },
  { id: 'iot', label: 'Embedded & IoT' },
  { id: 'web', label: 'Web Applications' },
];

export function AdminProjectsPanel() {
  const { data, notify } = usePortfolio();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProjectItem | null>(null);
  const [techText, setTechText] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [status, setStatus] = useState<StatusState | null>(null);

  const isNew = Boolean(editingId && !data.projects.some((p) => p.id === editingId));

  const startEdit = (project: ProjectItem, idx: number) => {
    setStatus(null);
    setEditingId(project.id);
    setDraft({
      ...project,
      liveDemoUrl: project.liveDemoUrl ?? '',
      order: project.order ?? idx,
    });
    setTechText(project.technologies.join(', '));
  };

  const startAdd = () => {
    setStatus(null);
    const id = `project-${Date.now()}`;
    setEditingId(id);
    setDraft({
      id,
      index: String(data.projects.length + 1).padStart(2, '0'),
      title: '',
      subtitle: '',
      description: '',
      technologies: [],
      categories: ['ai-ml'],
      image: '',
      imageAlt: '',
      githubUrl: '',
      liveDemoUrl: '',
      isFeatured: false,
      domainLabel: '',
      order: data.projects.length,
    });
    setTechText('');
  };

  const toggleCategory = (cat: EditableProjectCategory) => {
    if (!draft) return;
    const exists = draft.categories.includes(cat);
    const next = exists
      ? draft.categories.filter((c) => c !== cat)
      : [...draft.categories, cat];
    setDraft({ ...draft, categories: next.length > 0 ? next : [cat] });
  };

  const handleSave = async () => {
    if (!draft) return;
    if (!draft.title.trim()) {
      setStatus({ type: 'error', message: 'Project title is required.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const id = isNew ? sanitizeSlugId(draft.title, 'project') : draft.id;
      const technologies = techText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20);
      await saveProject(
        {
          ...draft,
          id,
          technologies,
          imageAlt: draft.imageAlt.trim() || draft.title.trim(),
        },
        draft.order ?? data.projects.length
      );
      setEditingId(null);
      setDraft(null);
      setStatus({ type: 'success', message: `Saved project "${draft.title.trim()}".` });
      notify(`Saved project "${draft.title.trim()}".`);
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
      await deleteProject(deleteTarget.id);
      setStatus({ type: 'success', message: `Deleted project "${deleteTarget.title}".` });
      setDeleteTarget(null);
      notify('Project deleted.');
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSaving(false);
    }
  };

  const renderForm = () => {
    if (!draft) return null;
    return (
      <div className="rounded-sm bg-[#111115] border border-[#D4B47C]/40 p-6 space-y-5">
        <h3 className="font-serif text-2xl text-[#F5F0E8]">
          {isNew ? 'Add New Project' : `Edit: ${draft.title || 'Project'}`}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="prj-title" className={ADMIN_LABEL_CLASS}>Project Title</label>
            <input
              id="prj-title"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prj-subtitle" className={ADMIN_LABEL_CLASS}>Subtitle</label>
            <input
              id="prj-subtitle"
              value={draft.subtitle}
              onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prj-domain" className={ADMIN_LABEL_CLASS}>Domain Label</label>
            <input
              id="prj-domain"
              value={draft.domainLabel}
              onChange={(e) => setDraft({ ...draft, domainLabel: e.target.value })}
              placeholder="e.g., Applied ML · Web Application"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prj-desc" className={ADMIN_LABEL_CLASS}>Description</label>
            <textarea
              id="prj-desc"
              rows={4}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prj-tech" className={ADMIN_LABEL_CLASS}>
              Technology Tags (comma separated)
            </label>
            <input
              id="prj-tech"
              value={techText}
              onChange={(e) => setTechText(e.target.value)}
              placeholder="Python, ESP32, Tiny MLP, React"
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prj-github" className={ADMIN_LABEL_CLASS}>GitHub URL</label>
            <input
              id="prj-github"
              value={draft.githubUrl}
              onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })}
              placeholder="https://github.com/..."
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="prj-demo" className={ADMIN_LABEL_CLASS}>Live Demo URL</label>
            <input
              id="prj-demo"
              value={draft.liveDemoUrl ?? ''}
              onChange={(e) => setDraft({ ...draft, liveDemoUrl: e.target.value })}
              placeholder="https://..."
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center gap-6 py-1">
            <div>
              <p className={ADMIN_LABEL_CLASS}>Filter Categories</p>
              <div className="flex flex-wrap gap-3">
                {CATEGORY_OPTIONS.map((opt) => (
                  <label key={opt.id} className="inline-flex items-center gap-2 text-[13px] text-[#C9C2B6] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.categories.includes(opt.id)}
                      onChange={() => toggleCategory(opt.id)}
                      className="accent-[#D4B47C]"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-[13px] text-[#F5F0E8] cursor-pointer mt-4 sm:mt-5">
              <input
                type="checkbox"
                checked={Boolean(draft.isFeatured)}
                onChange={(e) => setDraft({ ...draft, isFeatured: e.target.checked })}
                className="accent-[#D4B47C]"
              />
              <span>Feature as full-width lead card</span>
            </label>
          </div>

          <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-12 gap-4 border-t border-[#F5F0E8]/[0.08] pt-4 items-start">
            <div className="sm:col-span-4">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#16161B] hairline-border">
                {draft.image ? (
                  <img src={draft.image} alt={draft.imageAlt || draft.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[#9C9486]">
                    No cover image
                  </div>
                )}
              </div>
            </div>
            <div className="sm:col-span-8 space-y-3">
              <FileUploadButton
                label="Upload Project Image"
                accept="image/jpeg,image/png,image/webp,image/avif"
                kind="image"
                folder={`portfolio/projects/${sanitizeSlugId(draft.title || draft.id, 'project')}`}
                onUploaded={(res) => {
                  setDraft((prev) => (prev ? { ...prev, image: res.url } : prev));
                  setStatus({ type: 'success', message: 'Image uploaded. Click Save Changes to update Firestore.' });
                }}
                onError={(msg) => setStatus({ type: 'error', message: msg })}
              />
              <div>
                <label htmlFor="prj-image" className={ADMIN_LABEL_CLASS}>Image URL</label>
                <input
                  id="prj-image"
                  value={draft.image}
                  onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                  placeholder="https://... or /src/assets/..."
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="prj-alt" className={ADMIN_LABEL_CLASS}>Image Alt Text</label>
                <input
                  id="prj-alt"
                  value={draft.imageAlt}
                  onChange={(e) => setDraft({ ...draft, imageAlt: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="button" disabled={saving} onClick={handleSave} className={ADMIN_PRIMARY_BTN}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{isNew ? 'Save Project' : 'Save Changes'}</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              const originalIdx = data.projects.findIndex((p) => p.id === editingId);
              if (originalIdx >= 0) {
                startEdit(data.projects[originalIdx], originalIdx);
              } else {
                startAdd();
              }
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
  };

  return (
    <AdminSectionCard
      eyebrow="Project Management"
      title="Featured Projects"
      description="Create, edit, upload cover images, add GitHub & live demo URLs, and manage technology tags."
      actions={
        <button type="button" onClick={startAdd} className={ADMIN_PRIMARY_BTN}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Project</span>
        </button>
      }
    >
      <StatusBanner status={status} onDismiss={() => setStatus(null)} />

      <div className="space-y-4">
        {isNew && renderForm()}

        {data.projects.map((project, idx) =>
          editingId === project.id ? (
            <div key={project.id}>{renderForm()}</div>
          ) : (
            <article
              key={project.id}
              className="rounded-sm bg-[#111115] hairline-border p-5 flex flex-col md:flex-row gap-5 items-start"
            >
              <div className="w-full md:w-44 aspect-[4/3] shrink-0 overflow-hidden rounded-sm bg-[#16161B] hairline-border">
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-[#9C9486]">
                    No image
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#9C9486]">
                  <span className="tabular-nums text-[#D4B47C] font-medium">{String(idx + 1).padStart(2, '0')}</span>
                  <span>·</span>
                  <span>{project.domainLabel}</span>
                  {project.isFeatured && (
                    <span className="inline-flex items-center gap-1 text-[#D4B47C] font-medium">
                      <Star className="h-3 w-3" aria-hidden="true" />
                      Featured
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-2xl text-[#F5F0E8] leading-snug">{project.title}</h3>
                <p className="text-[13.5px] text-[#C9C2B6] line-clamp-2">{project.description}</p>
                <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#9C9486] pt-1">
                  <span>{project.technologies.join(' · ')}</span>
                  {project.githubUrl && (
                    <span className="inline-flex items-center gap-1 text-[#C9C2B6]">
                      <Github className="h-3 w-3" aria-hidden="true" /> GitHub set
                    </span>
                  )}
                  {project.liveDemoUrl && (
                    <span className="inline-flex items-center gap-1 text-[#D4B47C]">
                      <ExternalLink className="h-3 w-3" aria-hidden="true" /> Demo set
                    </span>
                  )}
                </div>
              </div>

              <div className="flex md:flex-col items-center md:items-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(project, idx)}
                  aria-label={`Edit ${project.title}`}
                  className={ADMIN_SECONDARY_BTN}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(project)}
                  aria-label={`Delete ${project.title}`}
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
        title="Delete project?"
        description={`This will permanently delete "${deleteTarget?.title}" from Cloud Firestore and remove it from your public portfolio.`}
        busy={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </AdminSectionCard>
  );
}
