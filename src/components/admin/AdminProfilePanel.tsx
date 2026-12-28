import { useEffect, useState } from 'react';
import { Loader2, Pencil, RotateCcw, Save, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatFriendlyFirebaseError } from '../../lib/firebase';
import { saveSiteConfig } from '../../services/portfolioService';
import type { ContactConfig, ProfileData } from '../../types/portfolio';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminSectionCard,
  FileUploadButton,
  StatusBanner,
  type StatusState,
} from './AdminUiPrimitives';

export function AdminProfilePanel() {
  const { data, notify } = usePortfolio();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<StatusState | null>(null);

  const [profile, setProfile] = useState<ProfileData>(data.profile);
  const [contact, setContact] = useState<ContactConfig>(data.contact);
  const [marqueeText, setMarqueeText] = useState(data.marqueeItems.join('\n'));
  const [interestsText, setInterestsText] = useState(data.profile.careerInterests.join('\n'));
  const [paragraphsText, setParagraphsText] = useState(data.profile.aboutParagraphs.join('\n\n'));
  const [footerNote, setFooterNote] = useState(data.footerNote);

  useEffect(() => {
    if (!editing) {
      setProfile(data.profile);
      setContact(data.contact);
      setMarqueeText(data.marqueeItems.join('\n'));
      setInterestsText(data.profile.careerInterests.join('\n'));
      setParagraphsText(data.profile.aboutParagraphs.join('\n\n'));
      setFooterNote(data.footerNote);
    }
  }, [data, editing]);

  const resetForm = () => {
    setProfile(data.profile);
    setContact(data.contact);
    setMarqueeText(data.marqueeItems.join('\n'));
    setInterestsText(data.profile.careerInterests.join('\n'));
    setParagraphsText(data.profile.aboutParagraphs.join('\n\n'));
    setFooterNote(data.footerNote);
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
      const nextProfile: ProfileData = {
        ...profile,
        careerInterests: interestsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 12),
        aboutParagraphs: paragraphsText
          .split(/\n{2,}/)
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 10),
      };
      const nextMarquee = marqueeText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20);

      await saveSiteConfig({
        profile: nextProfile,
        contact,
        resume: data.resume ?? { url: '', fileName: '', storagePath: '' },
        membership: data.membership,
        marqueeItems: nextMarquee,
        footerNote,
      });

      setEditing(false);
      setStatus({ type: 'success', message: 'Profile and contact details saved to Firestore.' });
      notify('Profile & contact details saved.');
    } catch (err) {
      setStatus({ type: 'error', message: formatFriendlyFirebaseError(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminSectionCard
      eyebrow="Profile Management"
      title="Identity, Bio & Contact"
      description="Update your name, headline, About Me narrative, portrait photo, social links, and contact details."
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6 rounded-sm bg-[#111115] hairline-border p-6">
          <h3 className="font-serif text-2xl text-[#F5F0E8] border-b border-[#F5F0E8]/[0.08] pb-3">
            Hero &amp; Identity
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pf-name" className={ADMIN_LABEL_CLASS}>Full Name</label>
              <input
                id="pf-name"
                disabled={!editing}
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="pf-monogram" className={ADMIN_LABEL_CLASS}>Monogram</label>
              <input
                id="pf-monogram"
                disabled={!editing}
                value={profile.monogram}
                onChange={(e) => setProfile({ ...profile, monogram: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pf-headline" className={ADMIN_LABEL_CLASS}>Professional Headline</label>
              <input
                id="pf-headline"
                disabled={!editing}
                value={profile.headline}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pf-roleline" className={ADMIN_LABEL_CLASS}>Role Line (Hero Eyebrow)</label>
              <input
                id="pf-roleline"
                disabled={!editing}
                value={profile.roleLine}
                onChange={(e) => setProfile({ ...profile, roleLine: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pf-subtitle" className={ADMIN_LABEL_CLASS}>Hero Subtitle</label>
              <textarea
                id="pf-subtitle"
                rows={3}
                disabled={!editing}
                value={profile.subtitle}
                onChange={(e) => setProfile({ ...profile, subtitle: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="pf-location" className={ADMIN_LABEL_CLASS}>Location</label>
              <input
                id="pf-location"
                disabled={!editing}
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="pf-year" className={ADMIN_LABEL_CLASS}>Academic Year / Status</label>
              <input
                id="pf-year"
                disabled={!editing}
                value={profile.academicYear}
                onChange={(e) => setProfile({ ...profile, academicYear: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="pf-college" className={ADMIN_LABEL_CLASS}>College (Hero &amp; About Snapshot)</label>
              <input
                id="pf-college"
                disabled={!editing}
                value={profile.college}
                onChange={(e) => setProfile({ ...profile, college: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="pf-cgpa" className={ADMIN_LABEL_CLASS}>CGPA (Hero &amp; About Snapshot)</label>
              <input
                id="pf-cgpa"
                disabled={!editing}
                value={profile.cgpa}
                onChange={(e) => setProfile({ ...profile, cgpa: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pf-degree" className={ADMIN_LABEL_CLASS}>Degree (Hero &amp; About Snapshot)</label>
              <input
                id="pf-degree"
                disabled={!editing}
                value={profile.degree}
                onChange={(e) => setProfile({ ...profile, degree: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <h3 className="font-serif text-2xl text-[#F5F0E8] border-b border-[#F5F0E8]/[0.08] pt-4 pb-3">
            About Me
          </h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="pf-about-summary" className={ADMIN_LABEL_CLASS}>About Summary Line</label>
              <input
                id="pf-about-summary"
                disabled={!editing}
                value={profile.aboutSummary}
                onChange={(e) => setProfile({ ...profile, aboutSummary: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="pf-about-paragraphs" className={ADMIN_LABEL_CLASS}>
                About Paragraphs (separate paragraphs with a blank line)
              </label>
              <textarea
                id="pf-about-paragraphs"
                rows={7}
                disabled={!editing}
                value={paragraphsText}
                onChange={(e) => setParagraphsText(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="pf-interests" className={ADMIN_LABEL_CLASS}>
                Career Interests (one per line)
              </label>
              <textarea
                id="pf-interests"
                rows={4}
                disabled={!editing}
                value={interestsText}
                onChange={(e) => setInterestsText(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <h3 className="font-serif text-2xl text-[#F5F0E8] border-b border-[#F5F0E8]/[0.08] pt-4 pb-3">
            Email, Social Links &amp; Footer
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ct-email" className={ADMIN_LABEL_CLASS}>Public Email</label>
              <input
                id="ct-email"
                type="email"
                disabled={!editing}
                value={contact.email}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="ct-phone" className={ADMIN_LABEL_CLASS}>Phone Number (optional)</label>
              <input
                id="ct-phone"
                type="tel"
                disabled={!editing}
                value={contact.phone ?? ''}
                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ct-github" className={ADMIN_LABEL_CLASS}>GitHub URL</label>
              <input
                id="ct-github"
                disabled={!editing}
                value={contact.githubUrl}
                onChange={(e) => setContact({ ...contact, githubUrl: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ct-linkedin" className={ADMIN_LABEL_CLASS}>LinkedIn URL</label>
              <input
                id="ct-linkedin"
                disabled={!editing}
                value={contact.linkedinUrl}
                onChange={(e) => setContact({ ...contact, linkedinUrl: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ct-endpoint" className={ADMIN_LABEL_CLASS}>
                Contact Form Endpoint URL (optional, e.g. Formspree)
              </label>
              <input
                id="ct-endpoint"
                disabled={!editing}
                value={contact.formEndpoint}
                onChange={(e) => setContact({ ...contact, formEndpoint: e.target.value })}
                placeholder="https://formspree.io/f/..."
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ct-heading" className={ADMIN_LABEL_CLASS}>Contact Heading</label>
              <input
                id="ct-heading"
                disabled={!editing}
                value={contact.heading}
                onChange={(e) => setContact({ ...contact, heading: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="ct-intro" className={ADMIN_LABEL_CLASS}>Contact Intro</label>
              <textarea
                id="ct-intro"
                rows={2}
                disabled={!editing}
                value={contact.intro}
                onChange={(e) => setContact({ ...contact, intro: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pf-marquee" className={ADMIN_LABEL_CLASS}>Marquee Items (one per line)</label>
              <textarea
                id="pf-marquee"
                rows={3}
                disabled={!editing}
                value={marqueeText}
                onChange={(e) => setMarqueeText(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pf-footer" className={ADMIN_LABEL_CLASS}>Footer Note</label>
              <input
                id="pf-footer"
                disabled={!editing}
                value={footerNote}
                onChange={(e) => setFooterNote(e.target.value)}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-sm bg-[#111115] hairline-border p-6 space-y-4">
            <h3 className="font-serif text-2xl text-[#F5F0E8]">Profile Portrait</h3>
            <div className="aspect-[3/4] w-full overflow-hidden rounded-sm bg-[#0A0A0C] hairline-border">
              {profile.portraitImage ? (
                <img
                  src={profile.portraitImage}
                  alt={profile.portraitAlt}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#9C9486]">
                  No image set
                </div>
              )}
            </div>

            {editing && (
              <div className="space-y-3">
                <FileUploadButton
                  label="Upload Portrait Photo"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  kind="image"
                  folder="portfolio/profile"
                  onUploaded={(res) => {
                    setProfile((prev) => ({ ...prev, portraitImage: res.url }));
                    setStatus({
                      type: 'success',
                      message: 'Portrait uploaded to Firebase Storage. Click Save Changes to publish.',
                    });
                  }}
                  onError={(msg) => setStatus({ type: 'error', message: msg })}
                />
                <p className="text-[11.5px] text-[#9C9486]">
                  JPG, PNG, WebP, or AVIF (max 5 MB). Remember to click Save Changes after uploading.
                </p>
              </div>
            )}

            <div>
              <label htmlFor="pf-portrait-url" className={ADMIN_LABEL_CLASS}>Portrait URL</label>
              <input
                id="pf-portrait-url"
                disabled={!editing}
                value={profile.portraitImage}
                onChange={(e) => setProfile({ ...profile, portraitImage: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="pf-portrait-caption" className={ADMIN_LABEL_CLASS}>Caption</label>
              <input
                id="pf-portrait-caption"
                disabled={!editing}
                value={profile.portraitCaption}
                onChange={(e) => setProfile({ ...profile, portraitCaption: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="pf-portrait-alt" className={ADMIN_LABEL_CLASS}>Alt Text</label>
              <input
                id="pf-portrait-alt"
                disabled={!editing}
                value={profile.portraitAlt}
                onChange={(e) => setProfile({ ...profile, portraitAlt: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      </div>
    </AdminSectionCard>
  );
}
